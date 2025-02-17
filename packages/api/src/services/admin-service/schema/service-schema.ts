import z from 'zod';
import { schema } from '~/db/pg/schema.js';
import {
	errorSchema,
	idParam,
	getResponseSchema,
	postResponseSchema,
	putResponseSchema,
} from './shared.js';
import { serviceInsertSchema, serviceSelectSchema } from '~/db/pg/index.js';
import { zodToJsonSchema } from 'zod-to-json-schema';

const createServiceBody = serviceInsertSchema.omit({ id: true });

export const createServiceSchema = {
	body: createServiceBody,
	...postResponseSchema(z.string()),
};
// console.dir(zodToJsonSchema(createServiceBody, 'CreateServiceBody'), { depth: null });

export const getServiceSchena = {
	params: idParam,
	...getResponseSchema(serviceSelectSchema),
};

const listServicesResponseSchema = z.array(serviceSelectSchema);

export const listServicesSchema = {
	...getResponseSchema(listServicesResponseSchema),
};
const updateServiceRequestBody = serviceSelectSchema.extend({ id: z.string() });
export const updateServiceSchema = {
	body: updateServiceRequestBody,
	...putResponseSchema(serviceSelectSchema),
};

export type CreateServiceBody = z.infer<typeof createServiceBody>;
export type GetServiceParams = z.infer<typeof idParam>;
export type GetServiceResponse = z.infer<typeof serviceSelectSchema>;
export type ListServicesResponse = z.infer<typeof listServicesResponseSchema>;
export type UpdateServiceBody = z.infer<typeof updateServiceRequestBody>;
export type UpdateServiceResponse = z.infer<typeof serviceSelectSchema>;
