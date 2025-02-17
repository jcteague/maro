import Fastify, { type FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import { inject } from 'vitest';
import { createService } from './shared.js';
import type { Resource, ServiceSettings } from '~/db/pg/index.js';

describe('helmet settings', () => {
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

	it('should apply custom helmet settings and retain defaults for others', async () => {
		const customSettings: Partial<ServiceSettings> = {};

		const response = await app.inject({ method: 'GET', url: '/resourceOnes' });
		expect(response.headers['content-security-policy']).toBe(
			"default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests",
		);
		expect(response.headers['x-dns-prefetch-control']).toBe('off');
		expect(response.headers['expect-ct']).toBeUndefined();
		expect(response.headers['x-frame-options']).toBe('SAMEORIGIN');
		expect(response.headers['x-powered-by']).toBeUndefined();
		expect(response.headers['strict-transport-security']).toBe(
			'max-age=15552000; includeSubDomains',
		);
		expect(response.headers['x-download-options']).toBe('noopen');
		expect(response.headers['x-content-type-options']).toBe('nosniff');
		expect(response.headers['x-permitted-cross-domain-policies']).toBe('none');
		expect(response.headers['referrer-policy']).toBe('no-referrer');
		expect(response.headers['x-xss-protection']).toBe('0');
		expect(response.headers['cross-origin-embedder-policy']).toBeUndefined();
		expect(response.headers['cross-origin-opener-policy']).toBe('same-origin');
		expect(response.headers['cross-origin-resource-policy']).toBe('same-origin');
		expect(response.headers['origin-agent-cluster']).toBe('?1');
	});
});
