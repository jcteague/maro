import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { PluginDefinition } from './plugin-registry.js';

export type ServicePluginRegistrationParams = {
	pluginName: string;
	options?: FastifyPluginOptions;
	initialize: (FastifyInstance, FastifyPluginOptions) => Promise<void>;
};

function apiPlugin({
	pluginName,
	options,
	initialize,
}: ServicePluginRegistrationParams): PluginDefinition {
	return {
		type: 'Api',
		pluginName,
		options,
		initialize,
	};
}

export default apiPlugin;
