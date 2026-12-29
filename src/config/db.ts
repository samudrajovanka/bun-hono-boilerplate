import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import * as schema from '@/schemas';
import { measureQueries } from '@/shared/utils/helpers/request-metrics';

const pool = measureQueries(
	new Pool({
		connectionString: process.env.DATABASE_URL,
	}),
);
pool.on('connect', (client) => {
	measureQueries(client);
});

const db = drizzle(pool, { schema });

export type Db = typeof db;
export { db };
