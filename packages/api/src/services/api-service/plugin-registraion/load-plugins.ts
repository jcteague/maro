import type { FastifyInstance } from 'fastify';
import { PluginRegistry } from './plugin-registry.js';
declare module 'fastify' {
	interface FastifyInstance {
		pluginRegistry: PluginRegistry;
	}
}

export const loadPlugins = async (app: FastifyInstance) => {
	const logger = app.log.child({ module: 'plugin-registration' });
	app.decorate('pluginRegistry', new PluginRegistry(logger));
	const pluginFolder = app.config.PLUGIN_FOLDER;
	logger.debug(pluginFolder, 'plugin folder');
	if (!pluginFolder) {
		return;
	}
	try {
		const registeredPlugins = await import(pluginFolder);
		const plugin = registeredPlugins.default;
		console.log('*** plugin', plugin);
		await plugin(app);
		logger.trace(plugin, 'imported plugin');
	} catch (err) {
		logger.error(err, 'Plugins not loaded');
	}
};
