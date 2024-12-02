import type { FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { NewServiceFixture } from '~/test-config/fixtures.js';

describe('Get Service', () => {
	let app: FastifyInstance;
	let sql: Sql;
	beforeAll(async () => {
		app = await buildApp();
		const dbUrl = inject('pgConnectionUri');
		sql = postgres(dbUrl, { transform: postgres.camel });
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
