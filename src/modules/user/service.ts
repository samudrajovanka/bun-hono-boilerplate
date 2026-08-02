import NotFoundError from '@/shared/exceptions/NotFoundError';
import type ProjectClient from '../project/client';
import type UserRepository from './repository';
import type { GetUsersParams } from './types';

export default class UserService {
	constructor(
		private readonly repository: UserRepository,
		private readonly projectClient: ProjectClient,
	) {}

	async getAll(params: GetUsersParams) {
		const { users, total } = await this.repository.getAll(params);

		return {
			users,
			total,
		};
	}

	async getById(id: string) {
		const user = await this.repository.getById(id);

		if (!user) {
			throw new NotFoundError('User not found');
		}

		const projects = await this.projectClient.getAll({
			pagination: {
				limit: 10,
				page: 1,
			},
			filter: {
				userId: id,
			},
		});

		const userWithProjects = {
			...user,
			projects: projects.projects,
		};

		return userWithProjects;
	}
}
