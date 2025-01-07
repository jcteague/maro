import { buildApp } from '~/app.js';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import { testServicePlugin } from './plugins/service-plugin.js';

describe('plugin registration', () => {
	let cleanupApp: () => Promise<void>;
	let app: FastifyInstance;
	beforeAll(async () => {
		process.env.PLUGIN_FOLDER = `${import.meta.dirname}/plugins/service-plugin.js`;
		const { service, resources, cleanup } = await createService();
		app = await buildApp();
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
});
