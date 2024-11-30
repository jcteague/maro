import type { FastifyReply, FastifyRequest } from 'fastify';

type HandlerProps = {
	Reply: 
};

export const getServiceHandler = async (
	request: FastifyRequest<HandlerProps>,
	reply: FastifyReply<HandlerProps>,
) => {
};