import type { FastifyReply, FastifyRequest } from 'fastify';

type HandlerProps = {
	Params: {
		id: string;
	};
	Reply:{
		
	}
};

export const getServiceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'getServiceHandler' });
	log.info('Getting service');
	log.trace(request.params, 'request params');
	const repository = request.serviceRepository;
	const service = await repository.getService(request.params.id);
	if (!service) {
		log.warn({ params: request.params }, 'Service not found');
		return reply.code(404).send();
	}
	log.trace(service, 'service');
	return reply.send(service);
};
