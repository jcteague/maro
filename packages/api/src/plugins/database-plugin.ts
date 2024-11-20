import fp from 'fastify-plugin';
import connectDb from '~/db/db-connect.js';
import type { Database } from '~/db/pg/schema.js';
import type { ResourceRepository, ServiceRepository } from '~/types/repositories.js';

let db: Database;
let serviceRespository: ServiceRepository;
let resourceRepository: ResourceRepository;

declare module 'fastify' {
	interface FastifyInstance {
		db: typeof db;
		serviceRepository: ServiceRepository;
		resourceRepository: ResourceRepository;
	}
	interface FastifyRequest {
		db: typeof db;
		serviceRepository: ServiceRepository;
		resourceRepository: ResourceRepository;
	}
}

const dbPlugin = fp(async (fastify, opts) => {
	if (!db) {
		const {
			db,
			repositories: { serviceRespository, resourceRepository },
		} = await connectDb(fastify);
	}
	fastify.decorate('db', db);
	fastify.decorate('serviceRepository', serviceRespository);
	fastify.decorate('resource', resourceRepository);
	fastify.decorateRequest('serviceRepository', serviceRespository);
	fastify.decorateRequest('resourceRepository', resourceRepository);
});

export default dbPlugin;
