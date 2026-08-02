import { createMiddleware } from 'hono/factory';
import type { RequestIdVariables } from '@/framework/middlewares/request-id';

export const logMiddleware = createMiddleware<{
	Variables: RequestIdVariables;
}>(async (c, next) => {
	const start = Date.now();

	await next();

	const duration = Date.now() - start;
	const now = new Date().toISOString();
	const requestId = c.get('requestId') || '-';
	const ip =
		c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
	const method = c.req.method;
	const path = c.req.path;
	const status = c.res.status;
	const userAgent = c.req.header('user-agent') || 'unknown';
	const ref = c.req.header('referer') || '-';

	console.log(
		`[${now}] <req-id:${requestId}> ${ip} - ${method} ${path} - ${status} - ${duration}ms - UA: "${userAgent}" - Referer: ${ref}`,
	);
});
