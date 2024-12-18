import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import ApiRepository, { ErrorCodes } from '~/db/pg/repositories/api-repository.js';
import { mapSubmissionData } from '~/db/shared/map-submission-data.js';
import type { Submission } from '~/types/service-response.js';

type HandlerProps = {
	Body: Submission[];
};
export const submissionListHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'submissionListHandler' });
		logger.info('submission list handler');
		const apiRepository = new ApiRepository(request, service, resource);
		const apiResponse = await apiRepository.getSubmissions();
		
		if (apiResponse.success) {
			return reply.code(200).send(mapSubmissionData(apiResponse.data));
		}
	};
