import type { FastifyInstance, FastifyPluginOptions } from 'fastify';

import type { ServicePluginDefinition, ServicePluginParams } from '~/types/plugins.js';

const servicePlugin = (params: ServicePluginParams): ServicePluginDefinition => {
	return {
		type: 'Service',
		...params,
	};
};

export default servicePlugin;
