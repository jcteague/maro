import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Service } from '~/db/pg/index.js';

type HandlerProps = {
	Reply: Array<Service>;
};

export const listServiceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'listServiceHandler' });
	log.info('Getting all service');
	const repository = request.serviceRepository;
	const services = await repository.getServices();
	log.trace(services, 'services');
	return reply.code(200).send(services);
};
