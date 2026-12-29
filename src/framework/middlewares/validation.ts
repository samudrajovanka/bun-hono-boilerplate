import { zValidator } from '@hono/zod-validator';
import type { ValidationTargets } from 'hono';
import type { z } from 'zod';
import ValidationError from '@/shared/exceptions/ValidationError';

export const validationMiddleware = <
	Target extends keyof ValidationTargets,
	Schema extends z.ZodType,
>(
	target: Target,
	schema: Schema,
) =>
	zValidator(target, schema, (result) => {
		if (!result.success) {
			const validations: Record<string, string> = {};
			for (const issue of result.error.issues) {
				validations[issue.path.join('.')] ??= issue.message;
			}
			throw new ValidationError(validations);
		}
	});
