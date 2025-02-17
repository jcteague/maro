import type { Sql } from 'postgres';
import ley from 'ley';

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
