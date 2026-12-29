import type { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { timeout } from 'hono/timeout';
import { trimTrailingSlash } from 'hono/trailing-slash';
import { app as appConfig } from '@/config/app';
import { logMiddleware } from '@/framework/middlewares/log';
import { globalRateLimit } from '@/framework/middlewares/rate-limit';
import { requestIdMiddleware } from '@/framework/middlewares/request-id';

export const setupMiddlewares = (app: Hono) => {
	app.use(
		cors({
			origin: appConfig.allowedCorsOrigins,
			allowHeaders: ['Authorization', 'Content-Type'],
		}),
	);
	app.use(secureHeaders({}));
	app.use(trimTrailingSlash());
	app.use(requestIdMiddleware);
	app.use(logMiddleware);
	app.use(bodyLimit({ maxSize: appConfig.bodyLimitSize }));
	app.use(timeout(appConfig.requestTimeoutMs));
	app.use(globalRateLimit);
};
