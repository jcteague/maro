import type { FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { NewServiceFixture } from '~/test-config/fixtures.js';
import { truncateTables } from '~/test-config/shared.js';

describe('Get Service', () => {
	let app: FastifyInstance;
	let sql: Sql;
	beforeAll(async () => {
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		app = await buildApp();
	});
	afterAll(async () => {
		await sql.end();
		await app.close();
	});

	it('should return 200 with valid id', async () => {
		const service = NewServiceFixture.create();
		const insert = await sql`INSERT INTO services ${sql(service)} RETURNING *`;
		const url = `/service/${insert[0].id}`;
		console.log('*** url', url);

		const response = await app.inject({
			method: 'GET',
			url,
		});
		expect(response.statusCode).toBe(200);
	});

	it('should return 400 with no id', async () => {
		const response = await app.inject({ method: 'GET', url: '/service' });
		expect(response.statusCode).toBe(404);
	});
	it('should return return 404 with invalid id', async () => {
		const response = await app.inject({ method: 'GET', url: '/service/missing-id' });
		expect(response.statusCode).toBe(404);
	});
});
