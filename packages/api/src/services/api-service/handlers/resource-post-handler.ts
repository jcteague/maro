import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import type { ResourceData as SubmissionInsertData } from '~/db/index.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Params: { id: string };
};
export const resourcePostHandler =
	(service: Service, resource: Resource) =>
	async (request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		request.log.info('Creating resource');
		const insertData: SubmissionInsertData = {
			data: request.body,
			createdAt: new Date(),
			updatedAt: new Date(),
		};
		const apiRepository = new ApiRepository(request, service, resource);
		try {
			const id = await apiRepository.saveResourceData(insertData);
			reply.code(201).send({ id });
		} catch (error) {
			request.log.error(error, 'Error saving resource data');
			reply.code(500).send({ error: 'Error saving resource data' });
		}
	};
