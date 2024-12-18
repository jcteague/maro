import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import type {
	Submission,
	NewSubmission as SubmissionInsertData,
} from '~/types/service-response.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Params: { id: string };
	Body: SubmissionInsertData;
};
export const submissionPutHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		const logger = request.log.child({ handler: 'submissionPutHandler' });
		logger.info({ resource: resource.resourceName }, 'Updating a resource submission');
		logger.trace({ input: request.body }, 'request update data');
		const apiRepository = new ApiRepository(request, service, resource);
		const updateData = { ...request.body, updatedAt: new Date() } as Submission;
		try {
			const response = await apiRepository.updateSubmissioData(updateData);
			if (response.success) {
				return reply.code(200).send(response.data);
			}
			return reply.code(response.errorCode as number).send('Error updating resource data');
		} catch (error) {
			logger.error({ error }, 'Error updating resource submission');
			return reply.code(500).send({ error: 'Error updating resource data' });
		}
	};
