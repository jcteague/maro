import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import type { JsonObject } from '~/types/service-response.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Body: JsonObject & { id: string };
};
export const submissionPutHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'submissionPutHandler' });
		logger.info({ resource: resource.resourceName }, 'Updating a resource submission');
		logger.trace({ input: request.body }, 'request update data');
		const apiRepository = new ApiRepository(request, service, resource);
		const { id, ...data } = request.body;
		try {
			const response = await apiRepository.updateSubmission({
				id,
				data,
				updatedAt: new Date(),
			});
			if (response.success) {
				return reply.code(200).send(response.data);
			}
			return reply.code(response.errorCode as number).send('Error updating resource data');
		} catch (error) {
			logger.error({ error }, 'Error updating resource submission');
			return reply.code(500).send({ error: 'Error updating resource data' });
		}
	};
