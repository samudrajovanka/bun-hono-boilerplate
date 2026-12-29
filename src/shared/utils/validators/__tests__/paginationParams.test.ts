import { describe, expect, test } from 'bun:test';
import { cursorPaginationQuery, paginationQuery } from '../paginationParams';

describe('paginationQuery', () => {
	const schema = paginationQuery({ limit: 5, maxLimit: 20 });

	test('uses defaults when query is empty', () => {
		expect(schema.parse({})).toEqual({ page: 1, limit: 5 });
	});

	test('parses numeric strings', () => {
		expect(schema.parse({ page: '3', limit: '20' })).toEqual({
			page: 3,
			limit: 20,
		});
	});

	test.each([['0'], ['-1'], ['1.5'], ['abc'], ['10001']])(
		'rejects page %s',
		(page) => {
			const result = schema.safeParse({ page });
			expect(result.success).toBe(false);
			expect(result.error?.issues[0]?.message).toBe('Use a page number from 1');
		},
	);

	test('rejects a limit above the maximum', () => {
		const result = schema.safeParse({ limit: '21' });
		expect(result.error?.issues[0]?.message).toBe('Use a limit from 1 to 20');
	});
});

describe('cursorPaginationQuery', () => {
	const schema = cursorPaginationQuery();

	test('uses the default limit and no cursor', () => {
		expect(schema.parse({})).toEqual({ limit: 10 });
	});

	test('keeps the cursor', () => {
		expect(schema.parse({ cursor: 'abc', limit: '50' })).toEqual({
			cursor: 'abc',
			limit: 50,
		});
	});

	test('rejects an empty cursor', () => {
		expect(schema.safeParse({ cursor: '' }).success).toBe(false);
	});
});
