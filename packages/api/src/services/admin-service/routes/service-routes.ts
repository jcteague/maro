import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import {
	createServiceSchema,
	getServiceSchena,
	updateServiceSchema,
} from '../schema/service-schema.js';
import { createServiceHandler } from '../handlers/service/ service-post-handler.js';
import { getServiceHandler } from '../handlers/service/service-get-handler.js';
import { updateServiceHandler } from '../handlers/service/service-put-handler.js';
import { getServiceResourcesHandler } from '../handlers/service/service-resources-get-handler.js';
import { listResourcesSchema } from '../schema/resource-schema.js';

const plugin: FastifyPluginAsync = async (app: FastifyInstance, opts) => {
	const router = app.withTypeProvider<ZodTypeProvider>();
	router.post('/service', { schema: createServiceSchema }, createServiceHandler);
	router.get('/service/:id', { schema: getServiceSchena }, getServiceHandler);
	router.put('/service', { schema: updateServiceSchema }, updateServiceHandler);
	router.get(
		'/service/:serviceId/resources',
		{ schema: listResourcesSchema },
		getServiceResourcesHandler,
	);
};

export default plugin;
