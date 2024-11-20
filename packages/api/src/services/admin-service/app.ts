import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import path from 'node:path';
import fastifyAutoload from '@fastify/autoload';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';

export default async function adminApp(server: FastifyInstance, opts: FastifyPluginOptions) {
	server.log.trace('Registering admin routes');
	server.setValidatorCompiler(validatorCompiler);
	server.setSerializerCompiler(serializerCompiler);
	await server.register(fastifyAutoload, {
		dir: path.join(import.meta.dirname, 'plugins'),
		options: { ...opts },
	});

	await server.register(fastifyAutoload, {
		dir: path.join(import.meta.dirname, 'routes'),
		ignoreFilter: path => path.includes('test'),

		autoHooks: true,
		cascadeHooks: true,
		options: { ...opts },
	});

	console.log(server.printRoutes());
}
