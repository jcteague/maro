import fastifyEnv from '@fastify/env';
import Fastify, { type FastifyInstance } from 'fastify';
import sensible from '@fastify/sensible';
import fp from 'fastify-plugin';
import fastifyAutoload from '@fastify/autoload';
import path from 'node:path';
import { buildApp } from '@maro/api';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// import adminApp from '';
// import apiApp from './services/api-service/app.js';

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

const instance: FastifyInstance = Fastify({
	logger: getLoggerOptions(),
	ajv: {
		customOptions: {
			coerceTypes: 'array', // change type of data to match type keyword
			removeAdditional: 'all', // Remove additional body properties
		},
	},
});
export const buildSampleApp = async () => {
	const app = await buildApp(instance);

	return app;
};
