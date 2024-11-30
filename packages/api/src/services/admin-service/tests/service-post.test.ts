import { buildApp } from '~/app.js';
import { NewServiceFixture } from '~/test-config/fixtures.js';
import { inject } from 'vitest';
import type { FastifyInstance } from 'fastify';

describe('Service Post', () => {
	let app: FastifyInstance;
	beforeAll(async () => {
		app = await buildApp();
	});
	it('Fails with no body', {}, async () => {
		// app = await buildApp();
		const response = await app.inject({ method: 'POST', url: '/service', body: {} });
		console.log(response.body);
		expect(response.statusCode).toBe(400);
	});
	it('Fails with incorrect body', {}, async () => {
		const body = { urlPrefix: 'test' };
		const response = await app.inject({ method: 'POST', url: '/service', body });
		expect(response.statusCode).toBe(400);
	});

	it('Succeeds with correct body', {}, async () => {
		const body = NewServiceFixture.create();
		const response = await app.inject({ method: 'POST', url: '/service', body });
		expect(response.statusCode).toBe(201);
	});
	it('Succeeds without url prefix', {}, async () => {
		const body = NewServiceFixture.create({ urlPrefix: undefined });
		const response = await app.inject({ method: 'POST', url: '/service', body });
		expect(response.statusCode).toBe(201);
	});
});
