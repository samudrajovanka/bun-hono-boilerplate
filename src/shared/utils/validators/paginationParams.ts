import { z } from 'zod';
import { validationMiddleware } from '@/framework/middlewares/validation';

type LimitOptions = { limit?: number; maxLimit?: number };

const MAX_PAGE = 10_000;

export const queryInt = (fallback: number, max: number, message: string) =>
	z
		.string()
		.optional()
		.transform((value) => (value === undefined ? fallback : Number(value)))
		.pipe(
			z
				.number({ error: message })
				.int(message)
				.min(1, message)
				.max(max, message),
		);

const limitParam = ({ limit = 10, maxLimit = 50 }: LimitOptions) =>
	queryInt(limit, maxLimit, `Use a limit from 1 to ${maxLimit}`);

export const paginationQuery = (options: LimitOptions = {}) =>
	z.object({
		page: queryInt(1, MAX_PAGE, 'Use a page number from 1'),
		limit: limitParam(options),
	});

export const cursorPaginationQuery = (options: LimitOptions = {}) =>
	z.object({
		cursor: z.string().min(1).optional(),
		limit: limitParam(options),
	});

export type PaginationParams = z.infer<ReturnType<typeof paginationQuery>>;

export type CursorPaginationParams = z.infer<
	ReturnType<typeof cursorPaginationQuery>
>;

export const zPaginationParamsValidator = validationMiddleware(
	'query',
	paginationQuery(),
);

export const zCursorPaginationParamsValidator = validationMiddleware(
	'query',
	cursorPaginationQuery(),
);
