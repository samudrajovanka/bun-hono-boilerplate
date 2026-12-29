import { describe, expect, test } from 'bun:test';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import { z } from 'zod';
import { validationMiddleware } from '@/framework/middlewares/validation';
import { errorHandler } from '../response';

const createApp = () => {
	const app = new Hono();
	app.use(bodyLimit({ maxSize: 20 }));
	app.post('/', validationMiddleware('json', z.object({})), (c) =>
		c.json({ success: true }),
	);
	app.get('/unavailable', () => {
		throw new HTTPException(503, { message: 'Upstream is down' });
	});
	app.onError(errorHandler);
	return app;
};

const post = (body: string) =>
	createApp().request('/', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'content-length': String(body.length),
		},
		body,
	});

describe('errorHandler', () => {
	test('answers malformed JSON with 400', async () => {
		const response = await post('{bad');
		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({
			success: false,
			message: 'Malformed JSON in request body',
			type: 'CLIENT',
		});
	});

	test('answers an oversized body with 413', async () => {
		const response = await post(JSON.stringify({ name: 'a'.repeat(50) }));
		expect(response.status).toBe(413);
		expect(await response.json()).toMatchObject({ type: 'CLIENT' });
	});

	test('keeps the status of a server-side HTTPException', async () => {
		const response = await createApp().request('/unavailable');
		expect(response.status).toBe(503);
		expect(await response.json()).toMatchObject({ type: 'SERVER' });
	});
});
