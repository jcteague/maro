import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource } from '~/db/pg/index.js';

type HandlerProps = {
	Reply: Resource[];
};

export const listResourcesHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'listResourceHandler' });
	log.info('getting all resources');
	log.debug(request.params, 'request params');
	const repository = request.resourceRepository;
	const resources = await repository.getResources();
	return resources;
};
