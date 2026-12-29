import type { Context, Env } from 'hono';
import type {
	CursorPaginationParams,
	PaginationParams,
} from '../validators/paginationParams';

type QueryContext<E extends Env, Query> = Context<
	E,
	string,
	{ out: { query: Query } }
>;

export const getPaginationFromQuery = <E extends Env>(
	c: QueryContext<E, PaginationParams>,
): PaginationParams => {
	const { page, limit } = c.req.valid('query');
	return { page, limit };
};

export const getCursorPaginationFromQuery = <E extends Env>(
	c: QueryContext<E, CursorPaginationParams>,
): CursorPaginationParams => {
	const { cursor, limit } = c.req.valid('query');
	return { cursor, limit };
};

export const calculateOffset = (pagination: PaginationParams) =>
	(pagination.page - 1) * pagination.limit;

export const generatePaginationMetaResponse = (
	pagination: PaginationParams,
	total: number,
) => ({
	page: pagination.page,
	limit: pagination.limit,
	total,
	totalPages: Math.ceil(total / pagination.limit),
});

export type PaginationMetaResponse = ReturnType<
	typeof generatePaginationMetaResponse
>;

export const generateCursorPaginationMetaResponse = (
	pagination: Pick<CursorPaginationParams, 'limit'>,
	nextCursor: string | null | undefined,
) => ({
	limit: pagination.limit,
	nextCursor,
});

export type CursorPaginationMetaResponse = ReturnType<
	typeof generateCursorPaginationMetaResponse
>;
