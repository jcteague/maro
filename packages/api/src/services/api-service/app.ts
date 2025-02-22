import type { FastifyInstance, FastifyPluginOptions, RegisterOptions } from 'fastify';

import type { ServiceSettings, ServiceWithResources } from '~/db/pg/index.js';
import { generateServiceRoutes } from './routes/api-routes.js';
import { loadPlugins } from './plugin-registration/load-plugins.js';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';

export default async function apiApp(app: FastifyInstance, opts: FastifyPluginOptions) {
	app.log.trace('Registering api service');
	await loadPlugins(app);
	const services = await app.serviceRepository.getServicesWithResources();

	app.log.trace(services, 'services');
	await Promise.all(services.map(generateServices(app)));
	await app.pluginRegistry.registerAPIPlugins(app);
	console.log(app.printRoutes());
}

const generateServices = (app: FastifyInstance) => async (service: ServiceWithResources) => {
	const opts: RegisterOptions = {};
	if (service.urlPrefix) {
		opts.prefix = `/${service.urlPrefix}`;
	}
	const settings = service.settings ?? {};
	await registerHelmetPlugin(settings, app);
	await registerCorsPlugin(settings, app);
	await app.pluginRegistry.registerServicePlugins(service.name, app, opts);
	app.log.info(opts, 'service options');

	return app.register(generateServiceRoutes(service), opts);
};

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
		['originAgentCluster', settings.originAgentCluster],
	);
	app.log.trace(helmetSettings, 'helmet settings');
	await app.register(helmet, helmetSettings);
}

async function registerCorsPlugin(settings: ServiceSettings, app: FastifyInstance) {
	const corsSettings: Record<string, unknown> = {};

	setIfExists(
		corsSettings,
		['origin', settings.cors?.origin],
		['methods', settings.cors?.methods],
		['allowedHeaders', settings.cors?.allowedHeaders],
		['exposedHeaders', settings.cors?.exposedHeaders],
		['credentials', settings.cors?.credentials],
		['maxAge', settings.cors?.maxAge],
		['preflightContinue', settings.cors?.preflightContinue],
		['optionsSuccessStatus', settings.cors?.optionsSuccessStatus],
	);
	app.log.trace(corsSettings, 'cors settings');
	await app.register(cors, corsSettings);
}
