import { z } from 'zod';
import { validationMiddleware } from '@/framework/middlewares/validation';

export const createUserValidator = z.object({
	name: z.string().min(1).max(255),
});

export const zCreateUserValidator = validationMiddleware(
	'json',
	createUserValidator,
);

export const userIdParamValidator = z.object({
	id: z.guid('Use a valid user id'),
});

export const zUserIdParamValidator = validationMiddleware(
	'param',
	userIdParamValidator,
);
