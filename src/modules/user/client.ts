import type { GetUsersParams, User } from './types';

export default interface UserClient {
	getAll(params: GetUsersParams): Promise<{ users: User[]; total: number }>;
}
