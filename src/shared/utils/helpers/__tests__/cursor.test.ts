import { describe, expect, test } from 'bun:test';
import ValidationError from '@/shared/exceptions/ValidationError';
import { decodeCursor, encodeCursor } from '../cursor';

const ID = '0b6f4c1e-8a4d-4c47-9a3e-5f2d7c1b9e10';

describe('cursor', () => {
	test('round-trips an id', () => {
		expect(decodeCursor(encodeCursor(ID))).toBe(ID);
	});

	test('produces a URL-safe value', () => {
		expect(encodeCursor(ID)).toMatch(/^[A-Za-z0-9_-]+$/);
	});

	test.each([
		['garbage', 'not-base64!'],
		['a non-uuid id', encodeCursor('42')],
		['a missing id', Buffer.from('{}').toString('base64url')],
		['invalid json', Buffer.from('{').toString('base64url')],
	])('rejects %s with a validation error', (_, cursor) => {
		expect(() => decodeCursor(cursor)).toThrow(ValidationError);
	});

	test('tells the client to reload the list', () => {
		try {
			decodeCursor('bad');
		} catch (error) {
			expect((error as ValidationError).validations).toEqual({
				cursor: 'This list changed. Load it again',
			});
		}
	});
});
