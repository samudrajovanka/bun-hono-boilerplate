export const app = {
	isProduction: process.env.NODE_ENV === 'production',
	port: Number(process.env.PORT) || 5000,
	allowedCorsOrigins: (process.env.ALLOWED_CORS_ORIGINS || '')
		.split(',')
		.map((origin) => origin.trim())
		.filter(Boolean),
	bodyLimitSize: Number(process.env.BODY_LIMIT) || 1_048_576,
	requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS) || 30_000,
	rateLimitWindowSec: Number(process.env.RATE_LIMIT_WINDOW_SEC) || 60,
	rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100),
	clientIpHeader: (process.env.CLIENT_IP_HEADER || '').trim().toLowerCase(),
	trustedProxyHops: Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1),
};
