import type { GetProjectsParams, Project } from './types';

export default interface ProjectClient {
	getAll(
		params: GetProjectsParams,
	): Promise<{ projects: Project[]; total: number }>;
}
