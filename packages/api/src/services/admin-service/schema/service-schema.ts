import z from 'zod';
import { schema, serviceInsertSchema, serviceSelectSchema } from '~/db/pg/schema.js';
import { errorSchema, idParam } from './shared.js';

const createServiceBody = serviceInsertSchema.omit({ id: true });
export const createServiceSchema = {
	body: createServiceBody,
	response: {
		201: z.string(),
		'4xx': { $ref: 'HttpError' },
		'5xx': { $ref: 'HttpError' },
	},
};

export type CreateServiceBody = z.infer<typeof createServiceBody>;
