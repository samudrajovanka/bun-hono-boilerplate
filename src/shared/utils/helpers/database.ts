import { DrizzleQueryError, type SQL, sql } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import ErrorConstant from '@/shared/constants/error';
import PgErrorConstant from '@/shared/constants/pgError';
import ConflictError from '@/shared/exceptions/ConflictError';
import type { Database, Transaction } from '@/shared/types/database';
import type { ErrorWithCode } from '@/shared/types/error';

export const dbCheckExist = async (
	db: Database | Transaction,
	table: PgTable,
	whereClause?: SQL,
) => {
	const rows = await db
		.select({ found: sql<number>`1` })
		.from(table)
		.where(whereClause)
		.limit(1);
	return rows.length > 0;
};

export const isUniqueViolation = (error: unknown) =>
	error instanceof DrizzleQueryError &&
	(error.cause as ErrorWithCode | undefined)?.code ===
		PgErrorConstant.code.UNIQUE_VIOLATION;

type CatchErrorDrizzleCause = {
	conflict?: { column: string } | { message: string };
};

export const catchErrorDrizzle = (
	error: unknown,
	cause: CatchErrorDrizzleCause,
) => {
	if (error instanceof DrizzleQueryError) {
		if (
			cause.conflict &&
			(error.cause as ErrorWithCode).code ===
				PgErrorConstant.code.UNIQUE_VIOLATION
		) {
			throw new ConflictError(
				'message' in cause.conflict
					? cause.conflict.message
					: ErrorConstant.template.conflict(cause.conflict.column),
			);
		}
	}
};
