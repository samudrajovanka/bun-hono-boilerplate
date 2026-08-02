import type { InferSelectModel } from 'drizzle-orm';
import type { userTable } from '@/schemas';
import type { PaginationParams } from '@/shared/utils/validators/paginationParams';

export type User = InferSelectModel<typeof userTable>;

export type GetUsersParams = {
	pagination: PaginationParams;
};
