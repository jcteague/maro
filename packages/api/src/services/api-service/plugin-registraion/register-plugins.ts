import type { FastifyInstance } from 'fastify';
import type { PluginDefinition, RoutePluginDefinition } from './plugin-registry.js';

export function registerPlugins(...plugins: Array<PluginDefinition | RoutePluginDefinition>) {
	return (app: FastifyInstance) => {
		app.pluginRegistry.addPlugins(plugins);
	};
}
