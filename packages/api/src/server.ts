import Fastify, { type FastifyInstance } from 'fastify';

// Import library to exit fastify process, gracefully (if possible)
import closeWithGrace from 'close-with-grace';

import { buildApp } from './app.js';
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

const instance: FastifyInstance = Fastify({
	logger: getLoggerOptions(),
	ajv: {
		customOptions: {
			coerceTypes: 'array', // change type of data to match type keyword
			removeAdditional: 'all', // Remove additional body properties
		},
	},
});

async function init() {
	console.log('intializing server');
	const app = await buildApp(instance);

	closeWithGrace({ delay: app.config.FASTIFY_CLOSE_GRACE_DELAY ?? 500 }, async ({ err }) => {
		if (err != null) {
			app.log.error(err);
		}
		await app.close();
	});
	await app.ready();

	try {
		// Start listening.
		await app.listen({ port: app.config.PORT ?? 3000 });
	} catch (err) {
		app.log.error(err);
		process.exit(1);
	}
}

init();
