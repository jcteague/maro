import type { FastifyInstance, HTTPMethods } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';

import { NewServiceFixture, ResourceFixtureBuilder } from '~/test-config/fixtures.js';
import type { Resource } from '~/db/pg/index.js';
import { truncateTables } from '~/test-config/shared.js';
import { createService, createTaskService } from './shared.js';
const urlPrefix = 'test';
import pluralize from 'pluralize';

describe('api routes', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let resources: Resource[];
	let cleanupService: () => Promise<void>;
	beforeAll(async () => {
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		const { resources: createdResources, cleanup } = await createService(urlPrefix);
		cleanupService = cleanup;
		resources = createdResources;
		app = await buildApp();
	});
	afterAll(async () => {
		cleanupService();
		await sql.end();
		await app.close();
	});
	it('should have routes for the service and resources', async () => {
		console.log('test');
		console.log(app.printRoutes());
		const [resource1, resource2] = resources;
		const resourceName = resource1.resourceName.toLocaleLowerCase();
		console.log('*** resource1', resource1.resourceName);
		expect(app.hasRoute({ url: `/${urlPrefix}/${resourceName}`, method: 'POST' })).toBeTruthy();
		expect(app.hasRoute({ method: 'GET', url: `/${urlPrefix}/${resourceName}/:id` })).toBeTruthy();
		expect(app.hasRoute({ url: `/${urlPrefix}/${resourceName}`, method: 'PUT' })).toBeTruthy();
		expect(
			app.hasRoute({ url: `/${urlPrefix}/${pluralize(resourceName)}`, method: 'GET' }),
		).toBeTruthy();
		expect(
			app.hasRoute({ method: 'DELETE', url: `/${urlPrefix}/${resourceName}/:id` }),
		).toBeTruthy();
	});
});
