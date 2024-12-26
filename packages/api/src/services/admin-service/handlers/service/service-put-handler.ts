import type { FastifyReply, FastifyRequest } from 'fastify';
import type { UpdateServiceBody } from '../../schema/service-schema.js';
import { Update } from 'drizzle-orm';
import type { Service } from '~/db/pg/index.js';

type HandlerProps = {
	Body: UpdateServiceBody;
	Reply: Service | string;
};

export const updateServiceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
	const log = request.log.child({ handler: 'updateServiceHandler' });
	log.info('Updating service');
	log.trace(request.body, 'request body');
	const repository = request.serviceRepository;
	try {
		const updatedService = await repository.updateService(request.body);
		log.trace(updatedService, 'updated service');
		if (!updatedService) {
			log.error({ id: request.body.id }, 'Service not found');
			return reply.notFound('Serivce not found');
		}
		log.trace(updatedService, 'updated service');
		return reply.code(200).send(updatedService);
	} catch (err) {
		console.log('*** put error', err);

		log.error(err);
		return reply.code(500).send('error');
	}
};
