import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import type { JsonObject, NewSubmission } from '~/types/service-response.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Params: { id: string };
	Body: JsonObject;
};
export const submissionPostHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'submissionPostHandler' });
		try {
			logger.info({ resource: resource.resourceName }, 'Creating resource submission');
			logger.trace({ input: request.body }, 'request data');
			const apiRepository = new ApiRepository(request, service, resource);
			const insertData: NewSubmission = {
				data: request.body,
				createdAt: new Date(),
				updatedAt: new Date(),
			};

			const response = await apiRepository.saveSubmission(insertData);
			if (response.success) {
				logger.debug({ id: response.data }, 'saved submission id');
				return reply.code(201).send(response.data);
			}
			logger.error({ reasons: response.errorCode }, 'Error saving resource data');
			return reply.code(response.errorCode as number).send({ error: 'Error saving resource data' });
		} catch (error) {
			logger.error(error, 'Error saving resource data');
			return reply.code(500).send({ error: 'Error saving resource data' });
		}
	};
