import { AsyncLocalStorage } from 'node:async_hooks';

export type RequestMetrics = { queries: number; dbMs: number };

const storage = new AsyncLocalStorage<RequestMetrics>();

export const withRequestMetrics = <T>(
	metrics: RequestMetrics,
	work: () => Promise<T>,
) => storage.run(metrics, work);

const isPromise = (value: unknown): value is Promise<unknown> =>
	typeof (value as Promise<unknown> | undefined)?.then === 'function';

type Queryable = { query: (...args: never[]) => unknown };

export const measureQueries = <T extends Queryable>(target: T) => {
	const query = target.query.bind(target) as (...args: unknown[]) => unknown;
	target.query = ((...args: unknown[]) => {
		const metrics = storage.getStore();
		const start = performance.now();
		const result = query(...args);
		if (metrics && isPromise(result)) {
			return result.finally(() => {
				metrics.queries += 1;
				metrics.dbMs += performance.now() - start;
			});
		}
		return result;
	}) as T['query'];
	return target;
};
