import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Resource, Service } from '~/db/pg/index.js';
import type ApiRepository from '~/db/pg/repositories/api-repository.js';

type HandlerProps = {
	Params: { id: string };
};
export const resourceGetHandler =
	(service: Service, resource: Resource) =>
	(request: FastifyRequest<HandlerProps>, reply: FastifyReply<HandlerProps>) => {
		return 'resource';
	};
