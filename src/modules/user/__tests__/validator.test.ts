import { describe, expect, test } from 'bun:test';
import { userIdParamValidator } from '../validator';

describe('userIdParamValidator', () => {
	test('accepts a UUID v7', () => {
		const id = '01a2c0ba-9c37-729c-a5c8-789264ad62ee';
		expect(userIdParamValidator.parse({ id })).toEqual({ id });
	});

	test('rejects an id that is not a UUID', () => {
		const result = userIdParamValidator.safeParse({ id: 'abc' });
		expect(result.error?.issues[0]?.message).toBe('Use a valid user id');
	});
});
