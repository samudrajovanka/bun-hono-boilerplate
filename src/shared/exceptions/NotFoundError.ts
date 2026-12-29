import ErrorConstant from '@/shared/constants/error';
import ClientError from './ClientError';

interface NotFoundErrorOptions {
	type?: string;
	statusCode?: number;
}

class NotFoundError extends ClientError {
	name: string;

	constructor(
		message: string = ErrorConstant.message.NOT_FOUND,
		options?: NotFoundErrorOptions,
	) {
		super(message, {
			type: options?.type ?? ErrorConstant.type.NOT_FOUND,
			statusCode: 404,
		});

		this.name = 'NotFoundError';
	}
}

export default NotFoundError;
