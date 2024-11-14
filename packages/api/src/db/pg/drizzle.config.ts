import {type Config, defineConfig} from 'drizzle-kit';
import type { Env } from '~/types/env.js';
const env = process.env as unknown as Env;

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/db/pg/schema.ts'],
  out: '../../migrations/pg',
  verbose: true,
  dbCredentials:{
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_DATABASE_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD
  }
}) satisfies Config;