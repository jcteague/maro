import { beforeEach, beforeAll } from 'vitest';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';

let pgContainer: StartedPostgreSqlContainer;
// beforeAll(async context => {});
afterAll(async () => {
	const dbConfig = inject('pgConfig');
	const connection = inject('pgConnectionUri');
	const sql = postgres(connection);
	const tables = ['services', 'resources'];
	// console.log('*** setup: truncating tables', tables);
	// await Promise.all(tables.map(table => sql`TRUNCATE TABLE ${sql(table)} CASCADE`));
});
