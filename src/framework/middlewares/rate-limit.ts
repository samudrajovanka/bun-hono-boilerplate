import type { Context, MiddlewareHandler } from 'hono';
import { rateLimiter } from 'hono-rate-limiter';
import { app as appConfig } from '@/config/app';
import type { AppEnv } from '@/framework/types/app';
import AppError from '@/shared/constants/error';
import { getClientIp } from '@/shared/utils/helpers/request';

type KeyGenerator = (c: Context<AppEnv>) => string;

type RateLimitOptions = {
	windowMs: number;
	limit: number;
	keyGenerator?: KeyGenerator;
};

const byIp: KeyGenerator = (c) => `ip:${getClientIp(c) || 'unknown'}`;

const tooManyRequests = (c: Context) =>
	c.json(
		{
			success: false,
			message: AppError.message.TOO_MANY_REQUESTS,
			type: AppError.type.TOO_MANY_REQUESTS,
		},
		429,
	);

export const createRateLimit = ({
	windowMs,
	limit,
	keyGenerator = byIp,
}: RateLimitOptions): MiddlewareHandler<AppEnv> =>
	rateLimiter<AppEnv>({
		windowMs,
		limit,
		keyGenerator,
		handler: tooManyRequests,
	});

export const globalRateLimit = createRateLimit({
	windowMs: appConfig.rateLimitWindowSec * 1000,
	limit: appConfig.rateLimitMaxRequests,
});
