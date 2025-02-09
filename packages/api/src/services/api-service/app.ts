import type { FastifyInstance, FastifyPluginOptions, RegisterOptions } from 'fastify';

import type { ServiceWithResources } from '~/db/pg/index.js';
import { generateServiceRoutes } from './routes/api-routes.js';
import { loadPlugins } from './plugin-registration/load-plugins.js';

const generateServices = (app: FastifyInstance) => async (service: ServiceWithResources) => {
	const opts: RegisterOptions = {};
	if (service.urlPrefix) {
		opts.prefix = `/${service.urlPrefix}`;
	}
	await app.pluginRegistry.registerServicePlugins(service.name, app, opts);
	app.log.info(opts, 'service options');

	return app.register(generateServiceRoutes(service), opts);
};

export default async function apiApp(app: FastifyInstance, opts: FastifyPluginOptions) {
	app.log.trace('Registering api service');
	await loadPlugins(app);
	const services = await app.serviceRepository.getServicesWithResources();
	app.log.trace(services, 'services');
	await Promise.all(services.map(generateServices(app)));
	await app.pluginRegistry.registerAPIPlugins(app);
	console.log(app.printRoutes());
}
