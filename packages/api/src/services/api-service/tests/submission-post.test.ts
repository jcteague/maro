import { inject } from 'vitest';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';
import postgres from 'postgres';
import { buildApp } from '~/app.js';
import Fastify from 'fastify';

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
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		resource = resources[0];

		app = await buildApp(Fastify());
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
		expect(response.statusCode).toBe(201);
		expect(response.body).not.toBeUndefined();
		expect(response.body).toBeTypeOf('string');
	});

	it('should not insert additional fields', async () => {
		const { body, statusCode } = await app.inject({
			method: 'POST',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload: {
				invalid: 'invalid value',
			},
		});
		expect(statusCode).toBe(201);
		const submission = await app.inject({
			method: 'POST',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}/${body}`,
		});

		expect(submission.json()).not.property('invalid');
	});
});
