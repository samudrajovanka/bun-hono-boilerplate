import { createMiddleware } from 'hono/factory';
import { app as appConfig } from '@/config/app';
import type { RequestIdVariables } from '@/framework/middlewares/request-id';
import { getClientIp } from '@/shared/utils/helpers/request';
import {
	type RequestMetrics,
	withRequestMetrics,
} from '@/shared/utils/helpers/request-metrics';

const serverTiming = (total: number, metrics: RequestMetrics) =>
	`total;dur=${total.toFixed(1)}, db;dur=${metrics.dbMs.toFixed(1)};desc="${metrics.queries} queries"`;

export const logMiddleware = createMiddleware<{
	Variables: RequestIdVariables;
}>(async (c, next) => {
	const start = performance.now();
	const metrics: RequestMetrics = { queries: 0, dbMs: 0 };

	await withRequestMetrics(metrics, next);

	const duration = performance.now() - start;
	c.res.headers.set('Server-Timing', serverTiming(duration, metrics));
	const origin = c.req.header('origin');
	if (origin && appConfig.allowedCorsOrigins.includes(origin)) {
		c.res.headers.set('Timing-Allow-Origin', origin);
	}

	const now = new Date().toISOString();
	const requestId = c.get('requestId') || '-';
	const ip = getClientIp(c) || 'unknown';
	const method = c.req.method;
	const path = c.req.path;
	const status = c.res.status;
	const userAgent = c.req.header('user-agent') || 'unknown';
	const ref = c.req.header('referer') || '-';

	console.log(
		`[${now}] <req-id:${requestId}> ${ip} - ${method} ${path} - ${status} - ${Math.round(duration)}ms - db: ${metrics.queries} queries, ${Math.round(metrics.dbMs)}ms - UA: "${userAgent}" - Referer: ${ref}`,
	);
});
