import {
	baseEnvValidator,
	productionEnvValidator,
} from '@/shared/utils/validators/env';

export const assertEnv = () => {
	const isProduction = process.env.NODE_ENV === 'production';
	const validator = isProduction ? productionEnvValidator : baseEnvValidator;
	const result = validator.safeParse(process.env);
	if (result.success) {
		return;
	}

	console.error('Invalid environment configuration:');
	for (const issue of result.error.issues) {
		console.error(`- ${issue.message}`);
	}
	process.exit(1);
};
