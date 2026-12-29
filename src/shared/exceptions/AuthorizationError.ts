import ErrorConstant from '@/shared/constants/error';
import ClientError from './ClientError';

interface AuthorizationErrorOptions {
	type?: string;
	statusCode?: number;
}

class AuthorizationError extends ClientError {
	name: string;

	constructor(
		message: string = ErrorConstant.message.UNAUTHORIZED,
		options?: AuthorizationErrorOptions,
	) {
		super(message, {
			type: options?.type ?? ErrorConstant.type.UNAUTHORIZED,
			statusCode: 403,
		});

		this.name = 'AuthorizationError';
	}
}

export default AuthorizationError;
