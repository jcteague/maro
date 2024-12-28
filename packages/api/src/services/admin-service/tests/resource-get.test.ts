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
import { schema } from '~/db/pg/schema.js';
import { truncateTables } from '~/test-config/shared.js';
import type { Resource } from '~/db/pg/index.js';

describe('Get Resource', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let serviceId: string;
	beforeAll(async context => {
		console.log('*** get resource test: dbName', process.env.DB_DATABASE_NAME);

		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		const serviceInsert =
			await sql`INSERT INTO services ${sql(NewServiceFixture.create())} RETURNING *`;
		serviceId = serviceInsert[0].id;
		app = await buildApp();
	});
	afterAll(async () => {
		await sql.end();
		await app.close();
	});
	it('should return 404 with no id', async () => {
		const response = await app.inject({ method: 'GET', url: '/resource' });
		expect(response.statusCode).toBe(404);
	});
	it('should return return 404 with invalid id', async () => {
		const response = await app.inject({ method: 'GET', url: '/resource/missing-id' });
		expect(response.statusCode).toBe(404);
	});
	it('should return 200 with valid id', async () => {
		const resource = NewResourceFixture.create({
			serviceId,
			resourceSchema: { properties: { field: { type: 'string' } } },
		});

		const [newResource] = await sql`INSERT INTO resources ${sql(resource)} RETURNING *`;
		const url = `/resource/${newResource.id}`;
		console.log({ newResource });

		const response = await app.inject({
			method: 'GET',
			url,
		});
		console.log('insert response', response);

		expect(response.statusCode).toBe(200);
	});
});
