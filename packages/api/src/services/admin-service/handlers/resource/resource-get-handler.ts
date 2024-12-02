import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource } from '~/db/pg/index.js';

type HandlerProps = {
	Params: {
		id: string;
	};
	Reply: Resource;
};

export const getResourceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'getResourceHandler' });
	log.info('Getting resource');
	log.debug(request.params, 'request params');
	const repository = request.resourceRepository;
	const resource = await repository.getResource(request.params.id);
	if (!resource) {
		log.warn({ params: request.params }, 'Resource not found');
		return reply.code(404).send();
	}
	log.trace(resource, 'resource');
	return reply.send(resource);
};
