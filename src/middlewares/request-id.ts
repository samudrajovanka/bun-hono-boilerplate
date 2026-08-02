import { randomUUID } from 'node:crypto';
import { createMiddleware } from 'hono/factory';

export type RequestIdVariables = {
	requestId: string;
};

export const requestIdMiddleware = createMiddleware<{
	Variables: RequestIdVariables;
}>(async (c, next) => {
	const requestId =
		c.req.header('x-request-id') ??
		c.req.header('x-cloud-trace-context')?.split('/')[0] ??
		randomUUID();

	c.set('requestId', requestId);

	await next();

	c.res.headers.set('x-request-id', requestId);
});
