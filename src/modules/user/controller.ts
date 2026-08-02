import { createFactory } from 'hono/factory';
import InvariantError from '@/exceptions/InvariantError';
import {
	generatePaginationMetaResponse,
	getPaginationFromQuery,
} from '@/utils/helpers/pagination';
import { successResponse } from '@/utils/helpers/response';
import { zPaginationParamsValidator } from '@/utils/validators/paginationParams';
import type UserService from './service';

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
					meta: generatePaginationMetaResponse(pagination, total),
				}),
			);
		});
	}

	getById() {
		return createHandlers(async (c) => {
			const id = c.req.param('id');

			if (!id) {
				throw new InvariantError('User id is required');
			}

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
