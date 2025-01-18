import type { FastifyInstance, FastifyPluginOptions } from 'fastify';

import type { RoutePluginDefinition, RoutePluginParams } from '~/types/plugins.js';

const routePlugin = (params: RoutePluginParams): RoutePluginDefinition => {
	return {
		type: 'Route',
		...params,
	};
};

export default routePlugin;
