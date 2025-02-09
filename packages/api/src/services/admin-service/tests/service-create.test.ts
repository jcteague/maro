import Fastify, { type FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { NewServiceFixture } from '~/test-config/fixtures.js';
import { truncateTables } from '~/test-config/shared.js';

describe('Create Service', () => {
	let app: FastifyInstance;
	let sql: Sql;
	beforeAll(async () => {
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		app = await buildApp(Fastify());
	});
	afterAll(async () => {
		await sql.end();
		await app.close();
	});

	it('should create a new service', async () => {
		const service = NewServiceFixture.create();
		const response = await app.inject({
			method: 'POST',
			url: '/service',
			payload: service,
		});
		expect(response.statusCode).toBe(201);
	});
});
