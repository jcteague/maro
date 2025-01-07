import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { registerPlugins } from '../../plugin-registraion/register-plugins.js';
import apiPlugin from '../../plugin-registraion/api-plugin.js';
import servicePlugin from '../../plugin-registraion/service-plugin.js';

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
	appliesTo: 'api',
	options: {},
	initialize: async (service: FastifyInstance) => {
		service.get('/pluginRoute', () => 'new route');
	},
});

export default registerPlugins(testApiPlugin, testServicePlugin);
