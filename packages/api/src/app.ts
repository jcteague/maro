import fastifyEnv from '@fastify/env';
import Fastify, { type FastifyInstance } from 'fastify';
import sensible from '@fastify/sensible';
import fp from 'fastify-plugin';
import fastifyAutoload from '@fastify/autoload';
import { envSchema } from './env.js';
import path from 'node:path';
import adminApp from './services/admin-service/app.js';
import apiApp from './services/api-service/app.js';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
/**
 * Do not use NODE_ENV to determine what logger (or any env related feature) to use
 * @see {@link https://www.youtube.com/watch?v=HMM7GJC5E2o}
 */
function getLoggerOptions() {
	// Only if the program is running in an interactive terminal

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


export const buildApp = async (app: FastifyInstance) => {
	await app.register(fastifyEnv, { schema: envSchema, dotenv: true });

	await app.register(sensible, { sharedSchemaId: 'HttpError' });

	await app.register(fastifyAutoload, {
		dir: path.join(__dirname, 'plugins'),
	});
	await app.register(fp(apiApp));
	await app.register(fp(adminApp));
	console.log(app.config); // or fastify[options.confKey]
	console.log(app.getEnvs());

	return app;
};
