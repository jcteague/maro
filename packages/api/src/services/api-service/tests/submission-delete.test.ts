import { buildApp } from '~/app.js';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';
import pluralize from 'pluralize';
import Fastify from 'fastify';

describe('api submission delete', async () => {
	let app: FastifyInstance;
	// let sql: Sql;
	let resource1: Resource;
	let resource2: Resource;
	let submissionTable: string;
	let cleanupInit: () => Promise<void>;
	let submissionId: string;
	let listEndpont: string;
	beforeAll(async () => {
		const { service, resources, cleanup } = await createService();
		[resource1, resource2] = resources;
		listEndpont = pluralize(resource1.resourceName.toLocaleLowerCase());
		cleanupInit = cleanup;
		app = await buildApp(Fastify());
		const insertResponse = await app.inject({
			method: 'POST',
			url: `/test/${resource1.resourceName.toLocaleLowerCase()}`,
			payload: {
				field: 'field value',
			},
		});
		submissionId = insertResponse.body;
	});
	afterAll(async () => {
		// await sql.end();
		await cleanupInit();
		await app.close();
	});
	it('should return 204 with valid deletion', async () => {
		const deleteResponse = await app.inject({
			method: 'DELETE',
			url: `/test/${resource1.resourceName.toLocaleLowerCase()}/${submissionId}`,
		});
		console.log('*** submission delete response', deleteResponse);
		expect(deleteResponse.statusCode).toBe(204);
		const fetch = await app.inject({
			method: 'GET',
			url: `/test/${listEndpont}`,
		});
		expect(fetch.json().length).toBe(0);
	});
	it('should return 404 if submission not found', async () => {
		const deleteResponse = await app.inject({
			method: 'DELETE',
			url: `/test/${resource1.resourceName.toLocaleLowerCase()}/invalid-id`,
		});
		expect(deleteResponse.statusCode).toBe(404);
	});
});
