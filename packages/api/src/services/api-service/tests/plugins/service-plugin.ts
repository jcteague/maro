import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { registerPlugins } from '../../plugin-registraion/register-plugins.js';
import apiPlugin from '../../plugin-registraion/api-plugin.js';
import servicePlugin from '../../plugin-registraion/service-plugin.js';
import { resourcePlugin } from '../../plugin-registraion/resource-plugin.js';
import routePlugin from '../../plugin-registraion/route-plugin.js';
import { vi } from 'vitest';

const testApiPlugin = apiPlugin({
	pluginName: 'service plugin',
	options: { prefix: 'plugin' },
	async initialize(server: FastifyInstance) {
		console.log('*** plugin service');
		server.get('/hello', (response, reply) => {
			return reply.send('world');
		});
		console.log(server.printRoutes());
	},
});

export const testServicePlugin = servicePlugin({
	pluginName: 'test service plugin',
	appliesToService: 'api',
	options: {},
	initialize: async (service: FastifyInstance) => {
		service.get('/pluginRoute', () => 'new route');
	},
});

const testResourcePlugin = resourcePlugin({
	pluginName: 'test resource plugin',
	appliesToResource: 'resource_one',
	appliesToService: 'api',
	initialize: async (service: FastifyInstance) => {
		service.get('/resource_one/pluginResourceRoute', () => 'new route');
	},
});
export const routeMatchHookMock = vi.fn();
const testRouteMatchPlugin = routePlugin({
	pluginName: 'test route match plugin',
	methods: ['GET'],
	routeMatches: route => route.includes('resource_one'),
	initialize: routeMatchHookMock,
});
export default registerPlugins(
	testApiPlugin,
	testServicePlugin,
	testResourcePlugin,
	testRouteMatchPlugin,
);
