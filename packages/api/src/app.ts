import fastifyEnv from '@fastify/env';
import Fastify, { type FastifyInstance } from 'fastify';
import sensible from '@fastify/sensible';
import fp from 'fastify-plugin';
import fastifyAutoload from '@fastify/autoload';
import { envSchema } from './env.js';
import path from 'node:path';
import adminApp from './services/admin-service/app.js';
import apiApp from './services/api-service/app.js';

/**
 * Do not use NODE_ENV to determine what logger (or any env related feature) to use
 * @see {@link https://www.youtube.com/watch?v=HMM7GJC5E2o}
 */
function getLoggerOptions() {
	// Only if the program is running in an interactive terminal
	console.log('log level', process.env.LOG_LEVEL);

	if (process.stdout.isTTY) {
		return {
			level: process.env.LOG_LEVEL ?? 'trace',
			transport: {
				target: 'pino-pretty',
				options: {
					translateTime: 'HH:MM:ss Z',
					ignore: 'pid,hostname',
				},
			},
		};
	}

	return { level: process.env.LOG_LEVEL ?? 'silent' };
}

const app: FastifyInstance = Fastify({
	logger: getLoggerOptions(),
	ajv: {
		customOptions: {
			coerceTypes: 'array', // change type of data to match type keyword
			removeAdditional: 'all', // Remove additional body properties
		},
	},
});
export const buildApp = async () => {
	await app.register(fastifyEnv, { schema: envSchema, dotenv: true });

	await app.register(sensible, { sharedSchemaId: 'HttpError' });
	await app.register(fastifyAutoload, {
		dir: path.join(import.meta.dirname, 'plugins'),
	});
	await app.register(fp(apiApp));
	await app.register(fp(adminApp));
	console.log(app.config); // or fastify[options.confKey]
	console.log(app.getEnvs());

	return app;
};
