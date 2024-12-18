import { inject } from 'vitest';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';
import postgres from 'postgres';
import { buildApp } from '~/app.js';

describe('api submission post', async () => {
	let app: FastifyInstance;
	let sql: Sql;
	let resource: Resource;
	let cleanupInit: () => Promise<void>;
	beforeAll(async () => {
		const { service, resources, cleanup } = await createService();
		cleanupInit = cleanup;
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME as string;
		sql = postgres({ ...dbConfig, transform: postgres.camel });
		resource = resources[0];

		app = await buildApp();
	});
	afterAll(async () => {
		await sql.end();
		await cleanupInit();
		await app.close();
	});
	it('should return 201 with submission id', async () => {
		const response = await app.inject({
			method: 'POST',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload: {
				field: 'field value',
			},
		});
		console.log('*** submission post response', response.body);
		expect(response.statusCode).toBe(201);
		expect(response.body).not.toBeUndefined();
		expect(response.body).toBeTypeOf('string');
	});

	it('should return 400 if validation fails', async () => {
		const response = await app.inject({
			method: 'POST',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload: {
				invalid: 'invalid value',
			},
		});
		expect(response.statusCode).toBe(400);
	});
});
