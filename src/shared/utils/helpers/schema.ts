import { type SQL, sql } from 'drizzle-orm';
import { type AnyPgColumn, timestamp, uuid } from 'drizzle-orm/pg-core';

export const timestamps = {
	createdAt: timestamp('created_at', { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true })
		.defaultNow()
		.notNull()
		.$onUpdate(() => new Date()),
};

export const uuidV7PrimaryKey = () =>
	uuid('id').primaryKey().default(sql`uuidv7()`);

export const baseColumns = {
	id: uuidV7PrimaryKey(),
	...timestamps,
};

export const lower = (column: AnyPgColumn): SQL => sql`lower(${column})`;
