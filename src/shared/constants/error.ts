const AppError = {
	message: {
		INVARIANT: 'Invariant error',
		CONFLICT: 'Conflict error',
		PERMISSION: 'You not allowed to access this resource',
		UNAUTHENTICATED: 'You are not authenticated',
		UNAUTHORIZED: 'You are not authorized',
		FORBIDDEN: "You don't have access",
		CLIENT: 'Client error',
		NOT_FOUND: 'Not found error',
		TOKEN_INVALID: 'Token invalid',
		TOKEN_EXPIRED: 'Token expired',
		NOT_FIELDS_PROVIDED: 'No fields provided to update',
		SERVER: 'Something went wrong. Try again later',
		TOO_MANY_REQUESTS: 'Too many requests. Try again later',
	},
	template: {
		conflict: (column: string) => `${column} already used`,
		notFound: (resource: string) => `${resource} not found`,
	},
	type: {
		SERVER: 'SERVER',
		CLIENT: 'CLIENT',
		NOT_FOUND: 'NOT_FOUND',
		VALIDATION: 'VALIDATION',
		INVARIANT: 'INVARIANT',
		UNAUTHENTICATED: 'UNAUTHENTICATED',
		UNAUTHORIZED: 'UNAUTHORIZED',
		FORBIDDEN: 'FORBIDDEN',
		TOKEN: 'TOKEN',
		TOKEN_EXPIRED: 'TOKEN_EXPIRED',
		CONFLICT: 'CONFLICT',
		DATABASE_VALIDATION: 'DATABASE_VALIDATION',
		TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
	},
} as const;

export default AppError;
