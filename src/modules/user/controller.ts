import { createFactory } from 'hono/factory';
import {
	generatePaginationMetaResponse,
	getPaginationFromQuery,
} from '@/shared/utils/helpers/pagination';
import { successResponse } from '@/shared/utils/helpers/response';
import { zPaginationParamsValidator } from '@/shared/utils/validators/paginationParams';
import type UserService from './service';
import { zUserIdParamValidator } from './validator';

const { createHandlers } = createFactory();

export default class UserController {
	constructor(private readonly service: UserService) {}

	getUsers() {
		return createHandlers(zPaginationParamsValidator, async (c) => {
			const pagination = getPaginationFromQuery(c);

			const { users, total } = await this.service.getAll({
				pagination,
			});

			return c.json(
				successResponse({
					message: 'Success get all users',
					data: {
						users,
					},
					meta: {
						pagination: generatePaginationMetaResponse(pagination, total),
					},
				}),
			);
		});
	}

	getById() {
		return createHandlers(zUserIdParamValidator, async (c) => {
			const { id } = c.req.valid('param');

			const userWithProjects = await this.service.getById(id);

			return c.json(
				successResponse({
					message: 'Success get user by id',
					data: {
						user: userWithProjects,
					},
				}),
			);
		});
	}
}
