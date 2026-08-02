import type { InferSelectModel } from 'drizzle-orm';
import type z from 'zod';
import type { projectsTable } from '@/schemas';
import type { PaginationParams } from '@/shared/utils/validators/paginationParams';
import type { payloadCreateProjectValidator } from './validator';

export type Project = InferSelectModel<typeof projectsTable>;

export type GetProjectsParams = {
	pagination: PaginationParams;
	filter?: {
		userId?: string;
	};
};

export type CreateProjectPayload = z.infer<
	typeof payloadCreateProjectValidator
>;
