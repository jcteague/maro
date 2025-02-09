import { buildApp } from '~/app.js';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';
import pluralize from 'pluralize';
import Fastify from 'fastify';

describe('api submission list', async () => {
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
		await app.inject({
			method: 'POST',
			url: `/test/${resource1.resourceName.toLocaleLowerCase()}`,
			payload: {
				field: 'field value',
			},
		});
		await app.inject({
			method: 'POST',
			url: `/test/${resource1.resourceName.toLocaleLowerCase()}`,
			payload: {
				field: 'field value',
			},
		});
	});
	afterAll(async () => {
		// await sql.end();
		await cleanupInit();
		await app.close();
	});
	it('should return 200 with submission list', async () => {
		const response = await app.inject({
			method: 'GET',
			url: `/test/${listEndpont}`,
		});
		expect(response.statusCode).toBe(200);
		expect(response.json().length).toBe(2);
	});

	it('should return empty array if there are no submissions that match', async () => {
		const listEndpont = pluralize(resource2.resourceName.toLocaleLowerCase());
		const response = await app.inject({
			method: 'GET',
			url: `/test/${listEndpont}`,
		});
		expect(response.statusCode).toBe(200);
		expect(response.json().length).toBe(0);
	});
});
