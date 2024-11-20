export interface Env {
  DB_TYPE: 'postgresql';
  PORT: number;
  LOG_LEVEL: string;
  FASTIFY_CLOSE_GRACE_DELAY: number;
  DATABASE_CONNECTION_STRING_URL: string;
  DB_HOST: string;
  DB_PORT: number;
  DB_DATABASE_NAME: string;
  DB_USER: string;
  DB_PASSWORD: string;
}
