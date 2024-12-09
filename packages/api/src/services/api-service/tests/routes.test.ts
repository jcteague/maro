import type { FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';

import { NewServiceFixture, ResourceFixtureBuilder } from '~/test-config/fixtures.js';
import type { Resource } from '~/db/pg/index.js';
import { truncateTables } from '~/test-config/shared.js';
import { log } from 'console';
import { createService } from './shared.js';
const urlPrefix = 'test';
describe('api routes', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let resources: Resource[];
	beforeAll(async () => {
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, transform: postgres.camel });
		const { resources: createdResources } = await createService(sql, urlPrefix);
		resources = createdResources;
		log('*** resources', resources);
		app = await buildApp();
	});
	afterAll(async () => {
		await sql.end();
		await app.close();
	});
	it('should have routes for the service and resources', async () => {
		console.log('test');

		const [resource1, resource2] = resources;
		log('*** resource1', resource1.resourceName);
		expect(
			app.hasRoute({
				url: `/${urlPrefix}/${resource1.resourceName.toLocaleLowerCase()}`,
				method: 'GET',
			}),
		).toBeTruthy();
	});
});
