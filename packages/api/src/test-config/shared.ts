import type { Sql } from 'postgres';
import ley from 'ley';

export const truncateTables = async (sql: Sql) => {
	console.log('*** setup: truncating tables');
	const tables = ['resources', 'services'].join(', ');
	const stmt = `TRUNCATE ${tables} CASCADE`;
	await sql`TRUNCATE resources, services CASCADE`.simple();
};

export const runMigrations = async (
	database: string,
	config: Record<string, string | undefined>,
) => {
	const migrationConfig = {
		config: { ...config, database },
		dir: 'migrations',
	};

	await ley.up(migrationConfig);
};
