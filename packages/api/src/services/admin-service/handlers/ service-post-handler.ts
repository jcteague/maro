import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CreateServiceBody } from '../schema/service-schema.js';

export const createServiceHandler = async (
	request: FastifyRequest<{ Body: CreateServiceBody }>,
	reply: FastifyReply<{ Reply: string }>,
) => {
	const log = request.log.child({ handler: 'createServiceHandler' });
	log.info('Creating service');
	log.trace(request.body, 'request body');
	const repository = request.serviceRepository;
	const id = await repository.createService(request.body);
	log.trace(id, 'service id');
	return reply.send(id);
};
