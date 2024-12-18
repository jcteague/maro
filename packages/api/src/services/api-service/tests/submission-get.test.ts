import { buildApp } from '~/app.js';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';

describe('api submission get', async () => {
	let app: FastifyInstance;
	// let sql: Sql;
	let resource: Resource;
	let submissionTable: string;
	let cleanupInit: () => Promise<void>;
	let submissionId: string;
	beforeAll(async () => {
		const { service, resources, cleanup } = await createService();
		resource = resources[0];
		cleanupInit = cleanup;
		app = await buildApp();
		const response = await app.inject({
			method: 'POST',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}`,
			payload: {
				field: 'field value',
			},
		});
		submissionId = response.body;
	});
	afterAll(async () => {
		// await sql.end();
		await cleanupInit();
		await app.close();
	});
	it('get should return 200 with submission data', async () => {
		const response = await app.inject({
			method: 'GET',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}/${submissionId}`,
		});
		console.log('*** submission get response', response.body);
		expect(response.statusCode).toBe(200);
		expect(response.json().data.field).toBe('field value');
	});
	it('should return 404 if submission not found', async () => {
		const response = await app.inject({
			method: 'GET',
			url: `/test/${resource.resourceName.toLocaleLowerCase()}/invalid-id`,
		});
		console.log('*** submission get response', response.body);
		expect(response.statusCode).toBe(404);
	});
});
