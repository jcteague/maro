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

	it('Succeeds with correct body', {}, async () => {
		// app = await buildApp();
		console.log('env', {
			DB_HOST: process.env.DB_HOST,
			DB_PORT: process.env.DB_PORT,
			DB_USER: process.env.DB_USER,
			DB_PASS: process.env.DB_PASS,
			DB_NAME: process.env.DB_DATABASE_NAME,
		});
		const body = NewServiceFixture.create();
		console.log('service body', body);

		const response = await app.inject({ method: 'POST', url: '/service', body });
		expect(response.statusCode).toBe(201);
	});
});
