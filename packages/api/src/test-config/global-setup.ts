import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import ley from 'ley';

declare module 'vitest' {
	export interface ProvidedContext {
		pgConfig: {
			host: string;
			port: number;
			username: string;
			password: string;
			database: string;
		};
		pgConnectionUri: string;
	}
}

let pgContainer: StartedPostgreSqlContainer;

export default async function setup({ provide }) {
	console.log('*** setup');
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

	console.log('setup: migrating');
	const config = {
		host: 'localhost',
		port: pgContainer.getPort(),
		username: pgContainer.getUsername(),
		password: pgContainer.getPassword(),
		database: 'test',
	};

	const migrationConfig = {
		config,
		dir: 'migrations',
	};
	console.log('migration config', migrationConfig);
	await ley.up(migrationConfig);
	console.log('setup: migration done');

	provide('pgConfig', config);
	provide('pgConnectionUri', pgContainer.getConnectionUri());
}
