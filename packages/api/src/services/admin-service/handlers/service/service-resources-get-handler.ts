import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';

type HandlerProps = {
	Params: {
		serviceId: string;
	};
	Reply: Resource[];
};

export const getServiceResourcesHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'getServiceResourcesHandler' });
	log.info('Getting service');
	log.debug(request.params, 'request params');
	const repository = request.resourceRepository;
	const resources = await repository.getResourcesForService(request.params.serviceId);

	log.trace(resources, 'service resources');
	return reply.send(resources);
};
