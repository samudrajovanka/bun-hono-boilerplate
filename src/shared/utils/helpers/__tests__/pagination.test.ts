import { describe, expect, test } from 'bun:test';
import {
	calculateOffset,
	generateCursorPaginationMetaResponse,
	generatePaginationMetaResponse,
} from '../pagination';

describe('calculateOffset', () => {
	test('starts at zero on the first page', () => {
		expect(calculateOffset({ page: 1, limit: 10 })).toBe(0);
	});

	test('skips earlier pages', () => {
		expect(calculateOffset({ page: 3, limit: 20 })).toBe(40);
	});
});

describe('generatePaginationMetaResponse', () => {
	test('rounds total pages up', () => {
		expect(generatePaginationMetaResponse({ page: 2, limit: 10 }, 21)).toEqual({
			page: 2,
			limit: 10,
			total: 21,
			totalPages: 3,
		});
	});

	test('reports zero pages for an empty list', () => {
		expect(
			generatePaginationMetaResponse({ page: 1, limit: 10 }, 0).totalPages,
		).toBe(0);
	});
});

describe('generateCursorPaginationMetaResponse', () => {
	test('returns the limit and next cursor', () => {
		expect(generateCursorPaginationMetaResponse({ limit: 10 }, 'abc')).toEqual({
			limit: 10,
			nextCursor: 'abc',
		});
	});
});
