import { pgTable, uniqueIndex, varchar } from 'drizzle-orm/pg-core';
import { baseColumns } from '@/utils/helpers/schema';

export const userTable = pgTable(
	'user',
	{
		...baseColumns,
		name: varchar('name').notNull(),
	},
	(table) => [uniqueIndex('user_name_idx').on(table.name)],
);
