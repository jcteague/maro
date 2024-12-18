import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CreateResourceBody } from '../../schema/resource-schema.js';

type HandlerProps = {
	Body: CreateResourceBody;
	Reply: string;
};

export const createResourceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'createResourceHandler' });
	log.info('Creating resource');
	log.trace(request.body, 'request body');
	const repository = request.resourceRepository;
	try {
		const id = await repository.createResource(request.body);
		if (!id) {
			log.error('Failed to create resource');
			return reply.code(500).send();
		}
		log.trace(id, 'service id');
		return reply.code(201).send(id);
	} catch (error) {
		log.error({ error }, 'Failed to create resource');
		return reply.code(500).send('Failed to create resource');
	}
};
