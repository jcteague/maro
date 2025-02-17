import type { FastifyInstance, FastifyPluginOptions, RegisterOptions } from 'fastify';

import type { ServiceSettings, ServiceWithResources } from '~/db/pg/index.js';
import { generateServiceRoutes } from './routes/api-routes.js';
import { loadPlugins } from './plugin-registration/load-plugins.js';
import helmet from '@fastify/helmet';

export default async function apiApp(app: FastifyInstance, opts: FastifyPluginOptions) {
	app.log.trace('Registering api service');
	await loadPlugins(app);
	const services = await app.serviceRepository.getServicesWithResources();
	app.log.trace(services, 'services');
	await Promise.all(services.map(generateServices(app)));
	await app.pluginRegistry.registerAPIPlugins(app);
	console.log(app.printRoutes());
}

const setIfExists = <T>(obj: T, ...tuples: [keyof T, T[keyof T]][]) => {
	for (const [key, value] of tuples) {
		if (value !== undefined) {
			obj[key] = value;
		}
	}
};
async function registerHelmetPlugin(settings: ServiceSettings, app: FastifyInstance) {
	const helmetSettings: Record<string, unknown> = {
		contentSecurityPolicy: settings.contentSecurityPolicy ?? { useDefaults: true },
	};

	setIfExists(
		helmetSettings,
		['dnsPrefetchControl', settings.dnsPrefetchControl],
		['expectCt', settings.expectCt],
		['frameguard', settings.frameguard],
		['hidePoweredBy', settings.hidePoweredBy],
		['hsts', settings.hsts],
		['ieNoOpen', settings.ieNoOpen],
		['noSniff', settings.noSniff],
		['permittedCrossDomainPolicies', settings.permittedCrossDomainPolicies],
		['referrerPolicy', settings.referrerPolicy],
		['xssFilter', settings.xssFilter],
		['crossOriginEmbedderPolicy', settings.crossOriginEmbedderPolicy],
		['crossOriginOpenerPolicy', settings.crossOriginOpenerPolicy],
		['crossOriginResourcePolicy', settings.crossOriginResourcePolicy],
		['originAgentCluster', settings.originAgentCluster]
	);

	await app.register(helmet, helmetSettings);
}

const generateServices = (app: FastifyInstance) => async (service: ServiceWithResources) => {
	const opts: RegisterOptions = {};
	if (service.urlPrefix) {
		opts.prefix = `/${service.urlPrefix}`;
	}
	const settings = service.settings ?? {};
	await registerHelmetPlugin(settings, app);
	await app.pluginRegistry.registerServicePlugins(service.name, app, opts);
	app.log.info(opts, 'service options');

	return app.register(generateServiceRoutes(service), opts);
};
