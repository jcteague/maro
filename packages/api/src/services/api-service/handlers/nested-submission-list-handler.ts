import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, ResourceReference, Service } from '~/db/pg/index.js';
import ApiRepository, { ErrorCodes } from '~/db/pg/repositories/api-repository.js';
import { mapSubmissionData } from '~/db/shared/map-submission-data.js';

type HandlerProps = {
	Params: { parentId: string };
};
export const nestedSubmissionListHandler =
	(service: Service, nestedResource: Resource, reference: ResourceReference) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'nestedSubmissionListHandler' });

		const { parentId } = request.params;
		if (!reference) {
			logger.error({ parentId, reference }, 'no reference for resource');
			return reply.code(400).send('no reference for resource');
		}
		logger.info(
			{ nestedResource: nestedResource.resourceName, parentId, reference },
			'getting nested list',
		);
		const apiRepository = new ApiRepository(request, service, nestedResource);
		const apiResponse = await apiRepository.getNestedSubmissions(parentId, reference);
		if (apiResponse.success) {
			return reply.code(200).send(mapSubmissionData(apiResponse.data));
		}
		logger.error({ error: apiResponse.errorCode }, 'error getting nested list');
		return reply.code(apiResponse.errorCode as number).send('Error getting nested list');
	};
