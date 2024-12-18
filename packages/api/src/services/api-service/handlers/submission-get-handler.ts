import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import ApiRepository, { ErrorCodes } from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Params: { id: string };
};
export const submissionGetHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'submissionPostHandler' });
		const { id } = request.params;
		logger.info({ resource: resource.resourceName, id }, 'getting resource submission');
		const apiRepository = new ApiRepository(request, service, resource);
		try {
			const response = await apiRepository.getSubmission(id);
			logger.debug(
				{ success: response.success, erroCode: response.errorCode },
				'response from getSubmission',
			);
			logger.trace({ data: response.data }, 'retrieved resource data');
			if (response.success) {
				return reply.code(200).send(response.data);
			}

			return reply.code(response.errorCode as number).send('Error getting resource data');
		} catch (error) {
			logger.error({ error }, 'failed to get resource data');
			return reply.code(500).send('Failed to get resource data');
		}
	};
