import type { FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import {
	NewResourceFixture,
	NewServiceFixture,
	ResourceFixture,
	ResourceFixtureBuilder,
} from '~/test-config/fixtures.js';
import type { Resource, Service } from '~/db/pg/index.js';

describe('Put Resource', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let service: Service;
	let resource: Resource;

	beforeAll(async () => {
		app = await buildApp();
		const dbUrl = inject('pgConnectionUri');
		sql = postgres(dbUrl, { transform: postgres.camel });
		service = (
			await sql<Service[]>`insert into services ${sql(NewServiceFixture.create())} returning *`
		)[0];
	});
	afterAll(async () => app.close());
	it('should update the service', async () => {
		const resourceFixture = ResourceFixtureBuilder({ serviceId: service.id })
			.withColumns([{ name: 'field', schema: { type: 'string' } }])
			.build();
		console.log('*** resourceFixture', resourceFixture);
		const resource = (
			await sql<Resource[]>`INSERT INTO resources ${sql(resourceFixture)} RETURNING *`
		)[0];
		resource.title = 'new title';

		const response = await app.inject({
			method: 'PUT',
			url: '/resource',
			body: resource,
		});
		expect(response.statusCode).toBe(200);
		const updatedResource = response.json();
		expect(updatedResource.title).toBe('new title');
	});
	it('should return 404 if service not found', async () => {
		const resourceFixture = ResourceFixtureBuilder({ serviceId: service.id })
			.withColumns([{ name: 'field', schema: { type: 'string' } }])
			.build();
		const resourceInsert = await sql<
			Resource[]
		>`INSERT INTO resources ${sql(resourceFixture)} RETURNING *`;
		// console.log('*** serviceInsert', serviceInsert);
		const resource = resourceInsert[0];

		resource.id = 'invalid-id';

		const response = await app.inject({
			method: 'PUT',
			url: '/resource',
			body: resource,
		});
		expect(response.statusCode).toBe(404);
	});
});
