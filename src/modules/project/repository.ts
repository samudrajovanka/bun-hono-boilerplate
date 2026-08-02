import { desc, eq } from 'drizzle-orm';
import type { Db } from '@/config/db';
import { calculateOffset } from '@/shared/utils/helpers/pagination';
import { projectsTable } from './schema';
import type { CreateProjectPayload, GetProjectsParams } from './types';

export default class ProjectRepository {
	constructor(private readonly db: Db) {}

	async getAll(params: GetProjectsParams) {
		const whereClause = params?.filter?.userId
			? eq(projectsTable.userId, params.filter.userId)
			: undefined;

		const [projects, total] = await Promise.all([
			this.db
				.select()
				.from(projectsTable)
				.where(whereClause)
				.limit(params.pagination.limit)
				.offset(calculateOffset(params.pagination))
				.orderBy(desc(projectsTable.createdAt)),
			this.db.$count(projectsTable, whereClause),
		]);

		return {
			projects,
			total,
		};
	}

	async create(payload: CreateProjectPayload) {
		const project = await this.db
			.insert(projectsTable)
			.values({
				name: payload.name,
				userId: payload.userId,
			})
			.returning()
			.then((projects) => projects[0]);

		return project;
	}
}
