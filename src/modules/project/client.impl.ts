import type ProjectClient from './client';
import type ProjectService from './service';
import type { GetProjectsParams } from './types';

export default class ProjectClientImpl implements ProjectClient {
	constructor(private projectService: ProjectService) {}

	getAll(params: GetProjectsParams) {
		return this.projectService.getAll(params);
	}
}
