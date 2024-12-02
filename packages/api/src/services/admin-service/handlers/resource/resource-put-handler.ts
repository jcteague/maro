import type { FastifyReply, FastifyRequest } from 'fastify';
import type { UpdateResourceBody } from '../../schema/resource-schema.js';
import { Update } from 'drizzle-orm';
import type { Resource } from '~/db/pg/index.js';

type HandlerProps = {
	Body: UpdateResourceBody;
	Reply: Resource;
};

export const updateResourceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'updateResourceHandler' });
	log.info('Updating resource');
	log.trace(request.body, 'request body');
	const repository = request.resourceRepository;
	const updatedResource = await repository.updateResource(request.body);
	log.trace(updatedResource, 'updated resource');
	if (!updatedResource) {
		log.error({ id: request.body.id }, 'resource not found');
		return reply.code(404).send();
	}
	log.trace(updatedResource, 'updated resource');
	return reply.code(200).send(updatedResource);
};
