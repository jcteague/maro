import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CreateServiceBody } from '../../schema/service-schema.js';

type HandlerProps = {
	Body: CreateServiceBody;
	Reply: string;
};

export const createServiceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'createServiceHandler' });
	log.info('Creating service');
	log.trace(request.body, 'request body');
	const repository = request.serviceRepository;
	const id = await repository.createService(request.body);
	log.trace(id, 'service id');
	return reply.code(201).send(id);
};
