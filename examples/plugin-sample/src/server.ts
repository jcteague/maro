import Fastify, { type FastifyInstance } from 'fastify';

// Import library to exit fastify process, gracefully (if possible)
import closeWithGrace from 'close-with-grace';

import { buildSampleApp } from './app.js';

async function init() {
	console.log('intializing server');
	const app = await buildSampleApp();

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
