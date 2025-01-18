import type {
	FastifyBaseLogger,
	FastifyInstance,
	FastifyPluginOptions,
	HTTPMethods,
	RouteShorthandOptions,
} from 'fastify';

export type PluginInitializationFn = (
	app: FastifyInstance,
	options: FastifyPluginOptions,
) => Promise<void>;

export type PluginType = 'Api' | 'Service' | 'Resource' | 'Route';

export interface PluginDefinition {
	type: PluginType;
	pluginName: string;
	options?: FastifyPluginOptions;
	initialize: PluginInitializationFn;
}

export type ServicePluginParams = {
	pluginName: string;
	appliesToService: string | string[];
	options?: FastifyPluginOptions;
	initialize: PluginInitializationFn;
};
export type ResourcePluginParams = {
	pluginName: string;
	appliesToService: string | string[];
	appliesToResource: string | string[];
	options?: FastifyPluginOptions;
	initialize: PluginInitializationFn;
};
export type RouteMethods = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface ServicePluginDefinition extends PluginDefinition {
	appliesToService: string | string[];
}
export interface ResourcePluginDefinition extends PluginDefinition {
	appliesToService: string | string[];
	appliesToResource: string | string[];
}
export interface RouteMatchPluginDefinition extends PluginDefinition {
	methods: RouteMethods[];
	routeMatches: (route: string) => boolean;
}
export interface ResourceRoutePluginDefinition extends ResourcePluginDefinition {
	methods: RouteMethods[];
}
export type RoutePluginDefinition = RouteMatchPluginDefinition | ResourceRoutePluginDefinition;

type RouteHooks = Pick<
	RouteShorthandOptions,
	| 'onRequest'
	| 'preParsing'
	| 'preValidation'
	| 'preHandler'
	| 'preSerialization'
	| 'onSend'
	| 'onResponse'
	| 'onTimeout'
	| 'onError'
	| 'onRequestAbort'
>;

export type RoutePluginParams =
	| {
			pluginName: string;
			appliesToService: string;
			appliesToResource: string;
			methods: RouteMethods[];
			initialize: PluginInitializationFn;
	  }
	| {
			pluginName: string;
			methods: RouteMethods[];
			routeMatches: (route: string) => boolean;
			initialize: PluginInitializationFn;
	  };

export class PluginRegistry {
	private plugins: Map<PluginType, PluginDefinition[]> = new Map();
	constructor(private logger: FastifyBaseLogger) {}
	addPlugins(plugins: PluginDefinition[]) {
		plugins.map((pluginDef: PluginDefinition) => {
			const type = pluginDef.type;
			if (this.plugins.has(type)) {
				this.plugins.get(type)?.push(pluginDef);
			} else {
				this.plugins.set(type, [pluginDef]);
			}
		});
	}
	async registerAPIPlugins(app: FastifyInstance) {
		const apiPlugins = (this.plugins.get('Api') ?? []).filter(plugin => plugin.type === 'Api');
		this.logger.trace(apiPlugins, 'API plugins');
		for (const { initialize, options } of apiPlugins) {
			await app.register(initialize, options || {});
		}
	}

	async registerServicePlugins(app: FastifyInstance, serviceName: string) {
		const servicePlugins = (this.plugins.get('Service') ?? []) as ServicePluginDefinition[];
		const applicablePlugins = servicePlugins.filter(appliesToService(serviceName));
		for (const { initialize, options, pluginName } of applicablePlugins) {
			initialize[Symbol.for('fastify.display-name')] = pluginName;
			await app.register(initialize, options || {});
		}
	}
	async registerResourcePlugins(app: FastifyInstance, serviceName: string, resourceName: string) {
		this.logger.debug({ serviceName, resourceName }, 'Registering resource plugins');
		const resourcePlugins = (this.plugins.get('Resource') as ResourcePluginDefinition[]) || [];
		const applicablePlugins = resourcePlugins.filter(
			filterResourcePlugins(serviceName, resourceName),
		);
		this.logger.trace(applicablePlugins, 'registerting resource plugins');
		for (const { initialize, options, pluginName } of applicablePlugins) {
			initialize[Symbol.for('fastify.display-name')] = pluginName;
			await app.register(initialize, options || {});
		}
	}
	async registerRoutePlugins(
		app: FastifyInstance,
		serviceName: string,
		resourceName: string,
		method: RouteMethods,
		route: string,
	) {
		console.log('*** registering route plugins');
		const routePlugins = (this.plugins.get('Route') ?? []) as RoutePluginDefinition[];
		const applicablePlugins = routePlugins.filter(
			matchingRouteFunctions(method, route, serviceName, resourceName),
		);
		console.log('route plugins', routePlugins);
		this.logger.trace(routePlugins, 'route plugins');
		for (const { initialize, options, pluginName } of applicablePlugins) {
			initialize[Symbol.for('fastify.display-name')] = pluginName;
			await app.register(initialize, options || {});
		}
	}
}

const filterResourcePlugins = (serviceName: string, resourceName: string) => {
	const checkService = appliesToService(serviceName);
	const checkResource = appliesToResource(resourceName);
	return plugin => checkResource(plugin) && checkService(plugin);
};

const appliesToService =
	(serviceName: string) => (plugin: { appliesToService: string | string[] }) =>
		Array.isArray(plugin.appliesToService)
			? plugin.appliesToService.includes(serviceName)
			: plugin.appliesToService === serviceName;

const appliesToResource =
	(resourceName: string) => (plugin: { appliesToResource: string | string[] }) =>
		Array.isArray(plugin.appliesToResource)
			? plugin.appliesToResource.includes(resourceName)
			: plugin.appliesToResource === resourceName;

const isResourceMatchPlugin = (
	plugin: RoutePluginDefinition,
): plugin is RouteMatchPluginDefinition => {
	return (plugin as RouteMatchPluginDefinition).routeMatches !== undefined;
};

function matchingRouteFunctions(
	method: RouteMethods,
	route: string,
	serviceName: string,
	resourceName: string,
): (value: RoutePluginDefinition, index: number, array: RoutePluginDefinition[]) => unknown {
	return plugin => {
		if (isResourceMatchPlugin(plugin)) {
			return plugin.methods.includes(method) && plugin.routeMatches(route);
		}
		const checkService = appliesToService(serviceName);
		const checkResource = appliesToResource(resourceName);
		return (
			(plugin as ResourceRoutePluginDefinition).methods.includes(method) &&
			checkService(plugin) &&
			checkResource(plugin)
		);
	};
}
