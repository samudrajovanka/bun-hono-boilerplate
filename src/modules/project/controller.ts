import { createFactory } from 'hono/factory';
import {
	generatePaginationMetaResponse,
	getPaginationFromQuery,
} from '@/shared/utils/helpers/pagination';
import { successResponse } from '@/shared/utils/helpers/response';
import { zPaginationParamsValidator } from '@/shared/utils/validators/paginationParams';
import type ProjectService from './service';
import type { CreateProjectPayload } from './types';
import { zPayloadCreateProjectValidator } from './validator';

const { createHandlers } = createFactory();

export default class ProjectController {
	constructor(private readonly service: ProjectService) {}

	getProjects() {
		return createHandlers(zPaginationParamsValidator, async (c) => {
			const pagination = getPaginationFromQuery(c);

			const { projects, total } = await this.service.getAll({
				pagination,
				filter: {
					userId: c.req.query('userId'),
				},
			});

			return c.json(
				successResponse({
					message: 'Success get all projects',
					data: {
						projects,
					},
					meta: generatePaginationMetaResponse(pagination, total),
				}),
			);
		});
	}

	createProject() {
		return createHandlers(zPayloadCreateProjectValidator, async (c) => {
			const payload = c.req.valid('json') as CreateProjectPayload;

			const project = await this.service.create(payload);

			return c.json(
				successResponse({
					message: 'Success create project',
					data: {
						project,
					},
				}),
			);
		});
	}
}
