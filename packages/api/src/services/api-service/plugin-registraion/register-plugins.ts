import type { FastifyInstance } from 'fastify';
import type { PluginDefinition } from './plugin-registry.js';

export function registerPlugins(...plugins: PluginDefinition[]) {
	return (app: FastifyInstance) => {
		app.pluginRegistry.addPlugins(plugins);
	};
}
