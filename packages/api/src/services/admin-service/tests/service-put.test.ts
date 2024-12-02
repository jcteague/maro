import type { FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { NewServiceFixture } from '~/test-config/fixtures.js';
import type { Service } from '~/db/pg/index.js';

describe('Put Service', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let service: Service;
	beforeAll(async () => {
		app = await buildApp();
		const dbUrl = inject('pgConnectionUri');
		sql = postgres(dbUrl, { transform: postgres.camel });
	});
	afterAll(async () => app.close());
	it('should update the service', async () => {
		const serviceInsert =
			await sql`INSERT INTO services ${sql(NewServiceFixture.create())} RETURNING *`;
		// console.log('*** serviceInsert', serviceInsert);
		service = serviceInsert[0] as Service;

		const response = await app.inject({
			method: 'PUT',
			url: '/service',
			body: { ...service, urlPrefix: 'new-prefix' },
		});
		expect(response.statusCode).toBe(200);
		const updatedService = response.json();
		expect(updatedService.urlPrefix).toBe('new-prefix');
	});
	it('should return 404 if service not found', async () => {
		const serviceInsert =
			await sql`INSERT INTO services ${sql(NewServiceFixture.create())} RETURNING *`;
		// console.log('*** serviceInsert', serviceInsert);
		service = serviceInsert[0] as Service;
		service.id = 'invalid-id';

		const response = await app.inject({
			method: 'PUT',
			url: '/service',
			body: { ...service, urlPrefix: 'new-prefix' },
		});
		expect(response.statusCode).toBe(404);
	});
});
