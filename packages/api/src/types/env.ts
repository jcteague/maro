export interface Env {
	DATABASE_CONNECTION_STRING_URL: string;
	DB_DATABASE_NAME: string;
	DB_HOST: string;
	DB_PASS: string;
	DB_PORT: number;
	DB_TYPE: 'postgresql';
	DB_USER: string;
	FASTIFY_CLOSE_GRACE_DELAY: number;
	LOG_LEVEL: string;
	PLUGIN_FOLDER?: string;
	PORT: number;
}
