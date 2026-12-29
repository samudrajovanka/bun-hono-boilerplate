import { projectsTable } from '@/modules/project/schema';
import { db } from '../config/db';

export const seedProjects = async () => {
	console.log('Seeding projects...');

	await db
		.insert(projectsTable)
		.values([
			{
				userId: 'seed-user',
				name: 'Project 1',
			},
		])
		.onConflictDoNothing();
};
