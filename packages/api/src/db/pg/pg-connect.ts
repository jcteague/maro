import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import postgres, { type Sql } from 'postgres';
import type { FastifyInstance } from 'fastify';
import { FastifyLogger } from '../db-logger.js';
import { schema } from '~/db/pg/schema.js';
import { PgServiceRepository } from './repositories/service-repository.js';
import { PgResourceRepository } from './repositories/resource-repository.js';

export const connect = (fastify: FastifyInstance) => {
	console.log('database connection details', {
		host: fastify.config.DB_HOST,
		port: fastify.config.DB_PORT,
		username: fastify.config.DB_USER,
		password: fastify.config.DB_PASS,
		database: fastify.config.DB_DATABASE_NAME,
	});
	const client: Sql = postgres({
		host: fastify.config.DB_HOST,
		port: fastify.config.DB_PORT,
		username: fastify.config.DB_USER,
		password: fastify.config.DB_PASS,
		database: fastify.config.DB_DATABASE_NAME,
	});
	const logger = new FastifyLogger(fastify.log);
	fastify.addHook('onClose', async () => client.end());
	const db = drizzle(client, { schema, logger });
	const serviceRespository = new PgServiceRepository(db, fastify);
	const resourceRepository = new PgResourceRepository(db, fastify);
	return { db, repositories: { serviceRespository, resourceRepository } };
};
