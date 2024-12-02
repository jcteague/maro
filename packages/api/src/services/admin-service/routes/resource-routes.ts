import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { createServiceSchema, getServiceSchena } from '../schema/service-schema.js';
import { createServiceHandler } from '../handlers/service/ service-post-handler.js';
import { getServiceHandler } from '../handlers/service/service-get-handler.js';
import {
	createResourceSchema,
	getResourceSchema,
	updateResourceSchema,
} from '../schema/resource-schema.js';
import { createResourceHandler } from '../handlers/resource/ resource-post-handler.js';
import { getResourceHandler } from '../handlers/resource/resource-get-handler.js';
import { updateResourceHandler } from '../handlers/resource/resource-put-handler.js';

const plugin: FastifyPluginAsync = async (app: FastifyInstance, opts) => {
	const router = app.withTypeProvider<ZodTypeProvider>();
	router.post('/resource', { schema: createResourceSchema }, createResourceHandler);
	router.get('/resource/:id', { schema: getResourceSchema }, getResourceHandler);
	router.put('/resource', { schema: updateResourceSchema }, updateResourceHandler);
	// router.get('/service/:id', { schema: getServiceSchena }, getServiceHandler);
	// router.put('/service', { schema: updateServiceSchema }, updateServiceHandler);
};

export default plugin;
