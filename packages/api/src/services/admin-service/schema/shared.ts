import z from 'zod';
export const idParam = z.object({ id: z.string() });
export const errorSchema = z.object({
	statusCode: z.number(),
	code: z.string().optional(),
	error: z.string().optional(),
	message: z.string().optional(),
});
export const createResponsePayload = (successResposeCode, successSchema) => {
	return {
		response: {
			[successResposeCode]: successSchema,
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const postResponseSchema = (successSchema = z.string()) =>
	createResponsePayload(201, successSchema);
export const getResponseSchema = successSchema => createResponsePayload(200, successSchema);
export const putResponseSchema = successSchema => createResponsePayload(200, successSchema);
export const deleteResponseSchema = (successSchema = z.string()) =>
	createResponsePayload(204, successSchema);
