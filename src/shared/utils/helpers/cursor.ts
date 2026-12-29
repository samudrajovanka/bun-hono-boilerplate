import ValidationError from '@/shared/exceptions/ValidationError';

export const encodeCursor = (id: string) =>
	Buffer.from(JSON.stringify({ id })).toString('base64url');

const UUID_PATTERN =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const decodeCursor = (cursor: string): string => {
	try {
		const decoded = JSON.parse(
			Buffer.from(cursor, 'base64url').toString('utf8'),
		) as { id?: unknown };
		if (typeof decoded.id === 'string' && UUID_PATTERN.test(decoded.id)) {
			return decoded.id;
		}
	} catch {}

	throw new ValidationError({ cursor: 'This list changed. Load it again' });
};
