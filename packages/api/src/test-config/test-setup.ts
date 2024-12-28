import { beforeEach, beforeAll, Suite } from 'vitest';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { Xid } from 'xid-ts';
import { runMigrations } from './shared.js';
interface ExtendedSuite extends Suite {
	dbName?: string;
}

interface ExtendedFile extends File {
	dbName?: string;
}
let pgContainer: StartedPostgreSqlContainer;
beforeAll(async (context: ExtendedSuite | ExtendedFile) => {
	const dbName = `test_${new Xid().toString()}`;
	process.env.DB_DATABASE_NAME = dbName;
	context.dbName = dbName;
	const dbConfig = inject('pgConfig');

	const connection = inject('pgConnectionUri');
	const sql = postgres(connection);
	await sql`CREATE DATABASE ${sql(dbName)}`.simple();
	await runMigrations(dbName, dbConfig);
});
afterAll(async (context: ExtendedSuite | ExtendedFile) => {
	console.log('*** teardown: db name', context.dbName);
	const dbConfig = inject('pgConfig');
	const connection = inject('pgConnectionUri');
	const sql = postgres(connection);

	await sql`DROP DATABASE ${sql(context.dbName as string)}`.simple();
	const tables = ['services', 'resources'];
	// console.log('*** setup: truncating tables', sql);
	// await Promise.all(tables.map(table => sql`TRUNCATE TABLE ${sql(table)} CASCADE`));
});
