import { beforeEach, beforeAll } from 'vitest';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import postgres, { type Sql } from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api';
import { schema } from '~/db/pg/schema.js';
import { sql } from 'drizzle-orm';
import { join, resolve } from 'node:path';
import ley from 'ley';

let pgContainer: StartedPostgreSqlContainer;
beforeAll(async context => {
	console.log('setup -- before all');
	global.hello = 'world';
	console.log('setup: setting up postgres container');
	pgContainer = await new PostgreSqlContainer().start();
	console.log('setup: container started');
	process.env.DB_HOST = pgContainer.getHost();
	process.env.DB_PORT = pgContainer.getPort().toString();
	process.env.DB_USER = pgContainer.getUsername();
	process.env.DB_PASS = pgContainer.getPassword();
	process.env.DB_NAME = pgContainer.getDatabase();
	process.env.DB_DATABASE_NAME = 'test';
	console.log('connection string', pgContainer.getConnectionUri());

	const client: Sql = postgres(pgContainer.getConnectionUri());
	
	console.log('setup: migrating');
	const config = {
		host: 'localhost',
		port: pgContainer.getPort(),
		username: pgContainer.getUsername(),
		password: pgContainer.getPassword(),
		database: 'test',
	};
	const dir = '../../migrations';
	console.log('migration dir', resolve(join('.', 'migrations')));

	const leyConfig = {
		config,
		dir: 'migrations',
	};
	console.log('migration config', leyConfig);
	await ley.up(leyConfig);
	console.log('setup: migration done');
});
beforeEach(() => {
	console.log('setup -- before each');
});
