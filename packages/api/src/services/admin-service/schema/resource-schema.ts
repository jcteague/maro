import z from 'zod';
import { resourceInsertSchema, resourceSelectSchema, resourceColumnSchema } from '~/db/pg/index.js';
import {
	errorSchema,
	idParam,
	getResponseSchema,
	postResponseSchema,
	putResponseSchema,
} from './shared.js';

const createResourceBody = resourceInsertSchema
	.omit({ id: true })
	.merge(z.object({ columns: resourceColumnSchema.array() }));

export const createResourceSchema = {
	body: createResourceBody,
	...postResponseSchema(z.string()),
};

export const getResourceSchema = {
	params: idParam,
	...getResponseSchema(resourceSelectSchema),
};

const listResourcesResponseSchema = z.array(resourceSelectSchema);
export const listResourcesSchema = {
	...getResponseSchema(listResourcesResponseSchema),
};

const updateResourceBody = resourceSelectSchema.extend({ id: z.string() });
export const updateResourceSchema = {
	body: updateResourceBody,
	...putResponseSchema(resourceSelectSchema),
};

export type CreateResourceBody = z.infer<typeof createResourceBody>;
export type GetResourceParams = z.infer<typeof idParam>;
export type GetResourceResponse = z.infer<typeof resourceSelectSchema>;
export type ListResourcesResponse = z.infer<typeof listResourcesResponseSchema>;
export type UpdateResourceBody = z.infer<typeof updateResourceBody>;
export type UpdateResourceResponse = z.infer<typeof resourceSelectSchema>;
