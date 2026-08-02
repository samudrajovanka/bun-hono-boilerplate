import { catchErrorDrizzle } from '@/shared/utils/helpers/database';
import type ProjectRepository from './repository';
import type { CreateProjectPayload, GetProjectsParams } from './types';

export default class ProjectService {
	constructor(private readonly repository: ProjectRepository) {}

	async getAll(params: GetProjectsParams) {
		const { projects, total } = await this.repository.getAll(params);

		return {
			projects,
			total,
		};
	}

	async create(payload: CreateProjectPayload) {
		try {
			const project = await this.repository.create(payload);

			return project;
		} catch (error) {
			catchErrorDrizzle(error, { conflict: { column: 'Project name' } });

			throw error;
		}
	}
}
