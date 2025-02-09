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
import { truncateTables } from '~/test-config/shared.js';
import Fastify from 'fastify';

describe('Put Resource', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let service: Service;
	let resource: Resource;

	beforeAll(async () => {
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		service = (
			await sql<Service[]>`insert into services ${sql(NewServiceFixture.create())} returning *`
		)[0];
		app = await buildApp(Fastify());
	});
	afterAll(async () => {
		await sql.end();
		await app.close();
	});
	it('should update the service', async () => {
		const resourceFixture = ResourceFixtureBuilder({ serviceId: service.id })
			// .withProperties({
			// 	properties: {
			// 		field: {type: 'string'}
			// 	}
			// })
			.build();
		// @ts-ignore
		const [resource] = await sql`INSERT INTO resources ${sql(resourceFixture)} RETURNING *`;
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
		const resourceFixture = ResourceFixtureBuilder({ serviceId: service.id }).build();

		// @ts-ignore
		const resourceInsert = await sql<Resource[]>`INSERT INTO resources ${sql(resourceFixture)} RETURNING *`; // biome-ignore format: oneline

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
