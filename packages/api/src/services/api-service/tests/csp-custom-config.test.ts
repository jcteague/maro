import Fastify, { type FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import { inject } from 'vitest';
import { createService } from './shared.js';
import type { Resource } from '~/db/pg/index.js';
describe('content security policy custom settings', () => {
	let app: FastifyInstance;
	let cleanupService: () => Promise<void>;
	let resource: Resource;

	beforeAll(async () => {
		const { resources, cleanup } = await createService({
			settings: {
				contentSecurityPolicy: {
					useDefaults: false,
					directives: {
						'default-src': ["'self'"],
						'script-src': ["'self'", 'https://example.com'],
						'img-src': ["'self'", 'https://example.com'],
					},
				},
			},
		});
		cleanupService = cleanup;
		resource = resources[0];
		app = await buildApp(Fastify());
	});
	afterAll(async () => {
		cleanupService();
		await app.close();
	});

	it('should have custom content security policy settings', async () => {
		const resourceName = resource.resourceName.toLocaleLowerCase();
		const response = await app.inject({ method: 'GET', url: '/resourceOnes' });

		expect(response.statusCode).toBe(404);
		expect(response.headers['content-security-policy']).toBe(
			"img-src 'self' https://example.com;script-src 'self' https://example.com;default-src 'self'",
		);
	});
});
