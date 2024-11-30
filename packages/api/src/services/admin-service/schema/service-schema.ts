import z from 'zod';
import { schema, serviceInsertSchema, serviceSelectSchema } from '~/db/pg/schema.js';
import {
	errorSchema,
	idParam,
	getResponseSchema,
	postResponseSchema,
	putResponseSchema,
} from './shared.js';
import { b } from 'vitest/dist/chunks/suite.B2jumIFP.js';

const createServiceBody = serviceInsertSchema.omit({ id: true });

export const createServiceSchema = {
	body: createServiceBody,
	...postResponseSchema(z.string()),
};

export const getServiceSchena = {
	params: idParam,
	...getResponseSchema(serviceSelectSchema),
};

const listServicesResponseSchema = z.array(serviceSelectSchema);

export const listServicesSchema = {
	...getResponseSchema(listServicesResponseSchema),
};
const udpdateServiceBody = serviceSelectSchema.extend({ id: z.string() });
export const updateServiceSchema = {
	body: udpdateServiceBody,
	...putResponseSchema(serviceSelectSchema),
};

export type CreateServiceBody = z.infer<typeof createServiceBody>;
export type GetServiceParams = z.infer<typeof idParam>;
export type GetServiceResponse = z.infer<typeof serviceSelectSchema>;
export type ListServicesResponse = z.infer<typeof listServicesResponseSchema>;
export type UpdateServiceBody = z.infer<typeof udpdateServiceBody>;
export type UpdateServiceResponse = z.infer<typeof serviceSelectSchema>;
