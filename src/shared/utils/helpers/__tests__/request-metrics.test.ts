import { describe, expect, test } from 'bun:test';
import {
	measureQueries,
	type RequestMetrics,
	withRequestMetrics,
} from '../request-metrics';

const fakeClient = () =>
	measureQueries({
		query: (_text: string, callback?: () => void) =>
			callback ? undefined : Promise.resolve({ rows: [] }),
	});

describe('measureQueries', () => {
	test('counts promise queries made inside a request', async () => {
		const client = fakeClient();
		const metrics: RequestMetrics = { queries: 0, dbMs: 0 };

		await withRequestMetrics(metrics, async () => {
			await Promise.all([client.query('select 1'), client.query('select 2')]);
			client.query('select 3', () => {});
		});

		expect(metrics.queries).toBe(2);
		expect(metrics.dbMs).toBeGreaterThanOrEqual(0);
	});

	test('ignores queries outside a request', async () => {
		const client = fakeClient();
		expect(await client.query('select 1')).toEqual({ rows: [] });
	});
});
