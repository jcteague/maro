import Fastify, { type FastifyInstance } from 'fastify';
import sensible from '@fastify/sensible';
import fp from 'fastify-plugin';

// Import library to exit fastify process, gracefully (if possible)
import closeWithGrace from 'close-with-grace';
import fastifyEnv from '@fastify/env';
import fastifyAutoload from '@fastify/autoload';
import path from 'node:path';
import { envSchema } from './env';

/**
 * Do not use NODE_ENV to determine what logger (or any env related feature) to use
 * @see {@link https://www.youtube.com/watch?v=HMM7GJC5E2o}
 */
function getLoggerOptions() {
  // Only if the program is running in an interactive terminal
  if (process.stdout.isTTY) {
    return {
      level: 'trace',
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

const server: FastifyInstance = Fastify({
  logger: getLoggerOptions(),
  ajv: {
    customOptions: {
      coerceTypes: 'array', // change type of data to match type keyword
      removeAdditional: 'all', // Remove additional body properties
    },
  },
});

async function init(){
    console.log('intializing server');
    
    await server.register(fastifyEnv, { schema: envSchema, dotenv: true });
    await server.register(sensible, { sharedSchemaId: 'HttpError' });
    await server.register(fastifyAutoload, {
        dir: path.join(import.meta.dirname, 'plugins'),
    });
    server.get('/', async (request, reply) => {
        return { hello: 'world' };
    });
    
    closeWithGrace({ delay: server.config.FASTIFY_CLOSE_GRACE_DELAY ?? 500 }, async ({ err }) => {
    if (err != null) {
      server.log.error(err);
    }

    await server.close();
  });
  await server.ready();

  try {
    // Start listening.
    await server.listen({ port: server.config.PORT ?? 3000 });
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }

}

init();