import ErrorConstant from '@/shared/constants/error';
import ClientError from './ClientError';

class ValidationError extends ClientError {
	constructor(validations: Record<string, string>) {
		super('Some fields need attention', {
			type: ErrorConstant.type.VALIDATION,
			validations,
		});
		this.name = 'ValidationError';
	}
}

export default ValidationError;
