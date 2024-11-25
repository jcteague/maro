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

const dbPlugin = fp((fastify, opts) => {
	const logger = fastify.log;
	logger.trace('Initializing db plugin');
	if (!db) {
		const dbArtifacts = connectDb(fastify);
		db = dbArtifacts.db;
		serviceRespository = dbArtifacts.repositories.serviceRespository;
		resourceRepository = dbArtifacts.repositories.resourceRepository;
	}

	fastify.decorate('db', db);
	fastify.decorate('serviceRepository', serviceRespository);
	fastify.decorate('resourceRepository', resourceRepository);
	fastify.addHook('onRequest', async request => {
		request.serviceRepository = serviceRespository;
		request.resourceRepository = resourceRepository;
		request.db = db;
	});
});

export default dbPlugin;
