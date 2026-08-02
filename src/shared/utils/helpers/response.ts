import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import AppError from '@/shared/constants/error';
import ClientError from '@/shared/exceptions/ClientError';
import type { PaginationMetaResponse } from './pagination';

type SuccessResponseParams = {
	message: string;
	data?: Record<string, unknown>;
	meta?: {
		pagination?: PaginationMetaResponse;
		[key: string]: unknown;
	};
	[key: string]: unknown;
};

export const successResponse = (params: SuccessResponseParams) => {
	return {
		success: true,
		...params,
	};
};

export const clientErrorResponse = (error: ClientError) => ({
	success: false,
	message: error.message,
	...(error.validations && { validations: error.validations }),
	type: error.type,
});

export const serverErrorResponse = (error: Error) => ({
	success: false,
	message: error.message,
	type: AppError.type.SERVER,
	error: process.env.NODE_ENV !== 'production' ? error.stack : undefined,
});

export const errorHandler = (error: Error, c: Context) => {
	if (error instanceof ClientError) {
		return c.json(
			clientErrorResponse(error),
			error.statusCode as ContentfulStatusCode,
		);
	}

	// Handle errors with explicit statusCode (e.g. rate limit, custom 4xx)
	if (
		'statusCode' in error &&
		typeof (error as Record<string, unknown>).statusCode === 'number'
	) {
		const statusCode = (error as Record<string, number>).statusCode;
		return c.json(
			{
				success: false,
				message: error.message,
				type:
					'type' in error
						? (error as Record<string, string>).type
						: AppError.type.CLIENT,
			},
			statusCode as ContentfulStatusCode,
		);
	}

	return c.json(serverErrorResponse(error), 500);
};
