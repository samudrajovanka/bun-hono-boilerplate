import ErrorConstant from '@/shared/constants/error';
import ClientError from './ClientError';

interface AuthenticationErrorOptions {
	type?: string;
	statusCode?: number;
}

class AuthenticationError extends ClientError {
	name: string;

	constructor(
		message: string = ErrorConstant.message.UNAUTHENTICATED,
		options?: AuthenticationErrorOptions,
	) {
		super(message, {
			type: options?.type ?? ErrorConstant.type.UNAUTHENTICATED,
			statusCode: options?.statusCode ?? 401,
		});

		this.name = 'AuthenticationError';
	}
}

export default AuthenticationError;
