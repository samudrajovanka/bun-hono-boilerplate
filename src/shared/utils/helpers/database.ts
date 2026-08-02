import { DrizzleQueryError, exists, type SQL } from 'drizzle-orm';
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
	return db
		.select({
			exists: exists(db.select().from(table).where(whereClause)),
		})
		.from(table)
		.then((result) => !!result[0].exists);
};

type CatchErrorDrizzleCause = {
	conflict?: {
		column: string;
	};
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
				ErrorConstant.template.conflict(cause.conflict.column),
			);
		}
	}
};
