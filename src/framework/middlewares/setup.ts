import type { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { timeout } from 'hono/timeout';
import { trimTrailingSlash } from 'hono/trailing-slash';
import { rateLimiter } from 'hono-rate-limiter';
import { app as appConfig } from '@/config/app';
import { logMiddleware } from '@/framework/middlewares/log';
import { requestIdMiddleware } from '@/framework/middlewares/request-id';

export const setupMiddlewares = (app: Hono) => {
	const allowedOrigins = (process.env.ALLOWED_CORS_ORIGINS || '')
		.split(',')
		.map((origin) => origin.trim())
		.filter(Boolean);

	app.use(
		cors({
			origin: allowedOrigins,
			allowHeaders: ['Authorization', 'Content-Type'],
		}),
	);
	app.use(secureHeaders());
	app.use(trimTrailingSlash());
	app.use(requestIdMiddleware);
	app.use(logMiddleware);
	app.use(bodyLimit({ maxSize: appConfig.bodyLimitSize }));
	app.use(timeout(appConfig.requestTimeoutMs));
	app.use(
		rateLimiter({
			keyGenerator: (c) =>
				c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
				c.req.header('x-real-ip') ||
				'unknown',
			windowMs: appConfig.rateLimitWindowSec * 1000,
			limit: appConfig.rateLimitMaxRequests,
		}),
	);
};
