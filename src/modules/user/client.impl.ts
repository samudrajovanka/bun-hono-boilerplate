import type UserClient from './client';
import type UserService from './service';
import type { GetUsersParams } from './types';

export default class UserClientImpl implements UserClient {
	constructor(private userService: UserService) {}

	getAll(params: GetUsersParams) {
		return this.userService.getAll(params);
	}
}
