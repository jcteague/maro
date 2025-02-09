import type { Env } from '~/types/env.js';
import z from 'zod';

declare module 'fastify' {
	interface FastifyInstance {
		config: Env;
	}
}

export const envSchema = {
	type: 'object',
	required: ['PORT', 'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASS', 'DB_TYPE', 'DB_DATABASE_NAME'],
	properties: {
		DB_TYPE: {
			type: 'string',
			enum: ['postgresql', 'mysql'],
			default: 'postgresql',
		},
		DB_HOST: {
			type: 'string',
		},
		DB_PORT: {
			type: 'number',
		},
		DB_DATABASE_NAME: {
			type: 'string',
		},
		DB_USER: {
			type: 'string',
		},
		DB_PASS: {
			type: 'string',
		},
		FASTIFY_CLOSE_GRACE_DELAY: {
			type: 'number',
			default: 500,
		},
		LOG_LEVEL: {
			type: 'string',
			default: 'info',
		},
		PLUGIN_FOLDER: {
			type: 'string',
			// default: './plugins'
		},

		PORT: {
			type: 'number',
			default: 3000,
		},
	},
};
