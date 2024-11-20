import type { FastifyInstance, FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { CreateServiceBody, createServiceSchema } from '../schema/service-schema.js';
import { createServiceHandler } from '../handlers/ service-post-handler.js';

const plugin: FastifyPluginAsync = async (app: FastifyInstance, opts) => {
	const router = app.withTypeProvider<ZodTypeProvider>();
	router.post('/service', { schema: createServiceSchema }, createServiceHandler);
};

export default plugin;
