import { buildApp } from '~/app.js';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import { testServicePlugin, routeMatchHookMock } from './plugins/service-plugin.js';
import Fastify from 'fastify';

describe('plugin registration', () => {
	let cleanupApp: () => Promise<void>;
	let app: FastifyInstance;
	beforeAll(async () => {
		process.env.PLUGIN_FOLDER = `${import.meta.dirname}/plugins/service-plugin.js`;
		const { service, resources, cleanup } = await createService();
		app = await buildApp(Fastify());
		cleanupApp = cleanup;
	});
	afterAll(async () => {
		await cleanupApp();
	});
	it('should load new service', async () => {
		expect(app.hasRoute({ method: 'GET', url: '/plugin/hello' })).toBe(true);
	});
	it('should register service level plugins', async () => {
		app.hasPlugin(testServicePlugin.pluginName);
	});
	it('should register resource plugins', async () => {
		console.log(app.printRoutes());
		const response = await app.inject({
			method: 'GET',
			url: '/test/resource_one/pluginResourceRoute',
		});

		expect(response.statusCode).toBe(200);
	});
	it('route plugins matching route should fire', async () => {
		await app.inject({ method: 'GET', url: '/test/resource_one/' });
		expect(routeMatchHookMock).toBeCalled();
	});
});
