import z from 'zod';
import { validationMiddleware } from '@/framework/middlewares/validation';

const nameValidator = z.string().min(1).max(255);

export const payloadCreateProjectValidator = z.object({
	name: nameValidator,
	userId: z.string().min(1).max(255),
});

export const zPayloadCreateProjectValidator = validationMiddleware(
	'json',
	payloadCreateProjectValidator,
);
