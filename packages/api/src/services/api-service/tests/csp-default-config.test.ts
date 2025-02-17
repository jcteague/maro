import Fastify, { type FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import { inject } from 'vitest';
import { createService } from './shared.js';
import type { Resource } from '~/db/pg/index.js';

describe('content security policy default settings', () => {
	let app: FastifyInstance;
	let cleanupService: () => Promise<void>;
	let resource: Resource;

	beforeAll(async () => {
		const { resources, cleanup } = await createService();
		cleanupService = cleanup;
		resource = resources[0];
		app = await buildApp(Fastify());
	});
	afterAll(async () => {
		cleanupService();
		await app.close();
	});

	it('should have default content security policy settings', async () => {
		const resourceName = resource.resourceName.toLocaleLowerCase();
		const response = await app.inject({ method: 'GET', url: '/resourceOnes' });
		expect(response.statusCode).toBe(404);
		expect(response.headers['content-security-policy']).toBe(
			"default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests",
		);
	});
});
;
