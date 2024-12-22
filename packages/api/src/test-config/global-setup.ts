import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import ley from 'ley';
import { runMigrations } from './shared.js';

declare module 'vitest' {
	export interface ProvidedContext {
		pgConfig: {
			host: string;
			port: number;
			username: string;
			password: string;
			database: string | undefined;
		};
		pgConnectionUri: string;
	}
}

let pgContainer: StartedPostgreSqlContainer;

export default async function setup({ provide }) {
	console.log('*** setup');

	console.log('setup: setting up postgres container');
	pgContainer = await new PostgreSqlContainer().start();
	console.log('setup: container started');
	process.env.DB_HOST = pgContainer.getHost();
	process.env.DB_PORT = pgContainer.getPort().toString();
	process.env.DB_USER = pgContainer.getUsername();
	process.env.DB_PASS = pgContainer.getPassword();
	process.env.DB_NAME = pgContainer.getDatabase();
	process.env.DB_DATABASE_NAME = 'test';
	process.env.LOG_LEVEL = 'trace';
	console.log('connection string', pgContainer.getConnectionUri());

	console.log('setup: migrating');
	const config = {
		host: 'localhost',
		port: pgContainer.getPort(),
		username: pgContainer.getUsername(),
		password: pgContainer.getPassword(),
		database: 'test',
	};

	provide('pgConfig', config);
	provide('pgConnectionUri', pgContainer.getConnectionUri());
	return function teardown() {
		console.log('*** teardown -- stopping postgres container');
		pgContainer.stop().then(() => console.log('*** teardown -- container stopped'));
	};
}
