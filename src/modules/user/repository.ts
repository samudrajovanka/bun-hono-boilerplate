import { desc } from 'drizzle-orm';
import type { Db } from '@/config/db';
import { calculateOffset } from '@/shared/utils/helpers/pagination';
import { userTable } from './schema';
import type { GetUsersParams } from './types';

export default class UserRepository {
	constructor(private readonly db: Db) {}

	async getAll(params: GetUsersParams) {
		const [users, total] = await Promise.all([
			this.db.query.userTable.findMany({
				limit: params.pagination.limit,
				offset: calculateOffset(params.pagination),
				orderBy: desc(userTable.createdAt),
			}),
			this.db.$count(userTable),
		]);

		return {
			users,
			total,
		};
	}

	async getById(id: string) {
		const user = await this.db.query.userTable.findFirst({
			where: (userTable, { eq }) => eq(userTable.id, id),
		});

		return user;
	}
}
