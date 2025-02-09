import type { FastifyInstance } from 'fastify';
import module from 'node:module';
import path from 'node:path';
import { PluginRegistry } from './plugin-registry.js';
declare module 'fastify' {
	interface FastifyInstance {
		pluginRegistry: PluginRegistry;
	}
}

// const findRootDir = (currentDir: string): string => {
// 	console.log('currentDir', currentDir);
// 	while (!fs.existsSync(path.join(currentDir, 'package.json'))) {
// 		const parentDir = path.dirname(currentDir);
// 		if (parentDir === currentDir) {
// 			throw new Error('Root directory not found');
// 		}
// 		currentDir = parentDir;
// 	}
// 	return currentDir;
// };

export const loadPlugins = async (app: FastifyInstance) => {
	const logger = app.log.child({ module: 'plugin-registration' });
	logger.trace('Loading plugins');
	app.decorate('pluginRegistry', new PluginRegistry(logger));

	console.log('*** module', process.cwd());
	const pluginFolder = app.config.PLUGIN_FOLDER;

	if (!pluginFolder) {
		logger.info('plugin folder location not set');
		return;
	}
	try {
		const rootDir = process.cwd();
		const pluginPath = path.resolve(rootDir, pluginFolder);
		logger.debug(pluginPath, 'plugin folder');
		const registeredPlugins = await import(pluginPath);
		const plugin = registeredPlugins.default;
		console.log('*** plugin', plugin);
		await plugin(app);
		logger.trace(plugin, 'imported plugin');
	} catch (err) {
		logger.error(err, 'Plugins not loaded');
	}
};
///Users/johnteague/my-stuff/maro/examples/plugin-sample/src/plugins/index.js
