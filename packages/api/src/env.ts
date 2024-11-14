import type { Env } from '~/types/env.js';

declare module 'fastify' {
  interface FastifyInstance {
    config: Env;
  }
}


export const envSchema = {
  type: 'object',
  required: ['PORT', 'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD'],
  properties: {
    PORT: {
      type: 'number',
      default: 3000,
    },
    LOG_LEVEL: {
      type: 'string',
      default: 'info',
    },
    FASTIFY_CLOSE_GRACE_DELAY: {
      type: 'number',
      default: 500,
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
    DB_PASSWORD: {
      type: 'string',
    },
  },
};