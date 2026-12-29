import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { app as appConfig } from '@/config/app';
import AppError from '@/shared/constants/error';
import ClientError from '@/shared/exceptions/ClientError';
import type {
	CursorPaginationMetaResponse,
	PaginationMetaResponse,
} from './pagination';

type SuccessResponseParams = {
	message: string;
	data?: Record<string, unknown>;
	meta?: {
		pagination?: PaginationMetaResponse | CursorPaginationMetaResponse;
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

const isProduction = () => appConfig.isProduction;

export const serverErrorResponse = (error: Error) => ({
	success: false,
	message: isProduction() ? AppError.message.SERVER : error.message,
	type: AppError.type.SERVER,
	error: isProduction() ? undefined : error.stack,
});

export const errorHandler = (error: Error, c: Context) => {
	if (error instanceof ClientError) {
		return c.json(
			clientErrorResponse(error),
			error.statusCode as ContentfulStatusCode,
		);
	}

	if (error instanceof HTTPException && error.status < 500) {
		return c.json(
			clientErrorResponse(
				new ClientError(error.message || undefined, {
					statusCode: error.status,
				}),
			),
			error.status as ContentfulStatusCode,
		);
	}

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

	console.error(
		`[req-id:${c.get('requestId') || '-'}] ${c.req.method} ${c.req.path} failed`,
		error,
	);
	const statusCode = error instanceof HTTPException ? error.status : 500;
	return c.json(serverErrorResponse(error), statusCode as ContentfulStatusCode);
};
