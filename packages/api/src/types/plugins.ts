import type { FastifyInstance, FastifyPluginOptions, RouteShorthandOptions } from 'fastify';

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
