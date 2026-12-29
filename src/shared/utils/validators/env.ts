import { z } from 'zod';

const required = (name: string) =>
	z
		.string({ error: `${name} is required` })
		.trim()
		.min(1, `${name} is required`);

export const baseEnvValidator = z.object({
	DATABASE_URL: required('DATABASE_URL'),
});

export const productionEnvValidator = baseEnvValidator.extend({
	ALLOWED_CORS_ORIGINS: required('ALLOWED_CORS_ORIGINS'),
});
