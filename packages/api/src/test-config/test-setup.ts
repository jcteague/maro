import { beforeEach, beforeAll } from 'vitest';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { Xid } from 'xid-ts';
import { runMigrations } from './shared.js';

let pgContainer: StartedPostgreSqlContainer;
beforeAll(async context => {
	const dbName = `test_${new Xid().toString()}`;
	process.env.DB_DATABASE_NAME = dbName;
	context.dbName = dbName;
	const dbConfig = inject('pgConfig');

	const connection = inject('pgConnectionUri');
	const sql = postgres(connection);
	await sql`CREATE DATABASE ${sql(dbName)}`.simple();
	await runMigrations(dbName, dbConfig);
});
afterAll(async context => {
	console.log('*** teardown: db name', context.dbName);
	const dbConfig = inject('pgConfig');
	const connection = inject('pgConnectionUri');
	const sql = postgres(connection);

	await sql`DROP DATABASE ${sql(context.dbName)}`.simple();
	const tables = ['services', 'resources'];
	// console.log('*** setup: truncating tables', sql);
	// await Promise.all(tables.map(table => sql`TRUNCATE TABLE ${sql(table)} CASCADE`));
});
