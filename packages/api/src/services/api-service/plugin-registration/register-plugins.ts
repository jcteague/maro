import type { FastifyInstance } from 'fastify';
import type { PluginDefinition, RoutePluginDefinition } from '~/types/plugins.js';

export default function registerPlugins(
	...plugins: Array<PluginDefinition | RoutePluginDefinition>
) {
	return (app: FastifyInstance) => {
		app.pluginRegistry.addPlugins(plugins);
	};
}
