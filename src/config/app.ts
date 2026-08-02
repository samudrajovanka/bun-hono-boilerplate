export const app = {
	bodyLimitSize: Number(process.env.BODY_LIMIT) || 1_048_576, // 1mb
	requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS) || 30_000, // 30s
	rateLimitWindowSec: Number(process.env.RATE_LIMIT_WINDOW_SEC) || 60, // 60s
	rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 100), // 100 requests
};
