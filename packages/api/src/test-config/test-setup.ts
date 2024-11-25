import { beforeEach, beforeAll } from 'vitest';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import postgres, { type Sql } from 'postgres';
import ley from 'ley';
import { inject } from 'vitest';
import { log } from 'console';

let pgContainer: StartedPostgreSqlContainer;
// beforeAll(async context => {});
beforeEach(async () => {
	const dbConfig = inject('pgConfig');
	log('*** setup: db config', dbConfig);
	const connection = inject('pgConnectionUri');
	const sql = postgres(connection);
	const tables = ['services', 'resources'];
	await Promise.all(tables.map(table => sql`TRUNCATE TABLE ${sql(table)} CASCADE`));
});
