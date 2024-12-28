import { inject } from 'vitest';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';
import postgres from 'postgres';
import { buildApp } from '~/app.js';

describe('api submission put', async () => {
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

		app = await buildApp();
	});
	afterAll(async () => {
		await sql.end();
		await cleanupInit();
		await app.close();
	});
	it('should update the resource passed to it', async () => {
		const resourceName = resource.resourceName;
		const payload: { id?: string; field: string } = { field: 'field value' };

		const submission = await app.inject({
			method: 'POST',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload,
		});

		payload.id = submission.body;
		console.log('*** update payload', payload);
		const update = await app.inject({
			method: 'put',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload,
		});
		console.log('*** update respnse', update);

		expect(update.statusCode).toBe(200);
		const savedSubmission = sql`select * from `;
	});
	it('should return 404 if resource doesn not exit', async () => {
		const payload: { id?: string; field: string } = { field: 'field value', id: 'bad' };
		const update = await app.inject({
			method: 'put',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload,
		});
		expect(update.statusCode).toBe(404);
	});
	it('should return 400 if validation fail', () => {});
});
