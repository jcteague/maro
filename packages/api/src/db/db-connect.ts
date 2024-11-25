import type { FastifyInstance } from 'fastify';
import { connect as pgConnect } from './pg/pg-connect.js';

export default function connectDb(fastify: FastifyInstance) {
	return pgConnect(fastify);
}
