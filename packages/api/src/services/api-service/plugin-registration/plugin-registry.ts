import type {
	FastifyBaseLogger,
	FastifyInstance,
	FastifyPluginOptions,
	HTTPMethods,
	RegisterOptions,
	RouteShorthandOptions,
} from 'fastify';
import type {
	PluginDefinition,
	PluginType,
	ResourcePluginDefinition,
	ResourceRoutePluginDefinition,
	RouteMatchPluginDefinition,
	RouteMethods,
	RoutePluginDefinition,
	ServicePluginDefinition,
} from '~/types/plugins.js';

export class PluginRegistry {
	private plugins: Map<PluginType, PluginDefinition[]> = new Map();
	constructor(private logger: FastifyBaseLogger) {}
	/**
	 * Adds an array of plugins to the registry.
	 *
	 * @param plugins - An array of PluginDefinition objects to be added to the registry.
	 *                  Each PluginDefinition object should have a `type` property.
	 *                  If a plugin of the same type already exists in the registry,
	 *                  the new plugin will be added to the existing array of plugins for that type.
	 *                  Otherwise, a new array will be created for the type.
	 */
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
	/**
	 * Registers API plugins with the provided Fastify instance.
	 *
	 * This method retrieves all plugins of type 'Api' from the internal plugin registry,
	 * logs them for tracing purposes, and then registers each plugin with the Fastify instance.
	 *
	 * @param {FastifyInstance} app - The Fastify instance to register the plugins with.
	 * @returns {Promise<void>} A promise that resolves when all plugins have been registered.
	 */
	async registerAPIPlugins(app: FastifyInstance) {
		const apiPlugins = (this.plugins.get('Api') ?? []).filter(plugin => plugin.type === 'Api');
		this.logger.trace(apiPlugins, 'API plugins');
		for (const { initialize, options } of apiPlugins) {
			await app.register(initialize, options || {});
		}
	}

	/**
	 * Registers service-specific plugins for a given Fastify application instance.
	 *
	 * @param app - The Fastify application instance to register the plugins with.
	 * @param serviceName - The name of the service for which the plugins should be registered.
	 * @returns A promise that resolves when all applicable plugins have been registered.
	 */
	async registerServicePlugins(
		serviceName: string,
		app: FastifyInstance,
		serviceOptions?: RegisterOptions,
	) {
		const servicePlugins = (this.plugins.get('Service') ?? []) as ServicePluginDefinition[];

		const applicablePlugins = servicePlugins.filter(appliesToService(serviceName));
		this.logger.trace({ applicablePlugins, serviceName }, 'service plugins');
		for (const { initialize, options: pluginOptions, pluginName } of applicablePlugins) {
			const options = { ...serviceOptions, ...pluginOptions };
			console.log('*** options', options);
			initialize[Symbol.for('fastify.display-name')] = pluginName;
			this.logger.debug(`registering service plugin: ${pluginName}`);
			await app.register(initialize, options || {});
		}
	}
	/**
	 * Registers resource plugins for a given service and resource.
	 *
	 * @param app - The Fastify instance to register the plugins with.
	 * @param serviceName - The name of the service for which the plugins are being registered.
	 * @param resourceName - The name of the resource for which the plugins are being registered.
	 *
	 * @returns A promise that resolves when all applicable plugins have been registered.
	 */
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
	/**
	 * Registers route plugins for a given route in the Fastify application.
	 *
	 * @param app - The Fastify instance to register the plugins with.
	 * @param serviceName - The name of the service to which the route belongs.
	 * @param resourceName - The name of the resource to which the route belongs.
	 * @param method - The HTTP method of the route.
	 * @param route - The route path.
	 * @returns A promise that resolves when all applicable plugins have been registered.
	 */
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
