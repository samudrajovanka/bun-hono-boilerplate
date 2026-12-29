import { getConnInfo } from '@hono/bun';
import type { Context } from 'hono';
import { app as appConfig } from '@/config/app';

const fromProxyHeader = (c: Context) => {
	const header = appConfig.clientIpHeader;
	if (!header) {
		return undefined;
	}
	const entries = (c.req.header(header) || '')
		.split(',')
		.map((entry) => entry.trim())
		.filter(Boolean);

	return header === 'x-forwarded-for'
		? entries.at(-appConfig.trustedProxyHops)
		: entries[0];
};

const fromSocket = (c: Context) => {
	try {
		return getConnInfo(c).remote.address;
	} catch {
		return undefined;
	}
};

export const getClientIp = (c: Context): string | undefined =>
	fromProxyHeader(c) || fromSocket(c) || undefined;
