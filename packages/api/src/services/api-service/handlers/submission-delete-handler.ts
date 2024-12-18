import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import ApiRepository, { ErrorCodes } from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Params: { id: string };
};
export const submissionDeleteHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'submissionDeleteHandler' });
		const { id } = request.params;
		logger.info({ resource: resource.resourceName, id }, 'getting resource submission');
		const apiRepository = new ApiRepository(request, service, resource);
		const apiResponse = await apiRepository.deleteSubmission(id);
		if (apiResponse.success) {
			return reply.code(204).send();
		}
		logger.error({ errorCode: apiResponse.errorCode }, 'Error deleting resource data');
		return reply.code(apiResponse.errorCode as number).send('Error deleting resource data');
	};
