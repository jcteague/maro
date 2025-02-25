import z from 'zod';
import { resources, type schema, services, type submissionTableColumns } from './schema.js';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { type jsonSchema, propertiesSchema } from './resource-property-schema.js';
import {
	serviceSettingsSchema,
	type contentSecurityPolicySchema,
} from './service-settings-schema.js';
export * from './resource-property-schema.js';
const referenceType = z.union([
	z.literal('has_one'),
	z.literal('has_many'),
	z.literal('belongs_to'),
]);

const resourceReference = z.object({
	field: z.string(),
	resource: z.string(),
	referenceType: referenceType,
	routeName: z.string(),
});

export const serviceInsertSchema = createInsertSchema(services, {
	settings: serviceSettingsSchema.optional(),
});

export const serviceSelectSchema = createSelectSchema(services, {
	settings: serviceSettingsSchema.optional(),
});
export const resourceInsertSchema = createInsertSchema(resources, {
	resourceSchema: propertiesSchema,
	references: z.record(z.string(), resourceReference).optional(),
});
export const resourceSelectSchema = createSelectSchema(resources, {
	resourceSchema: propertiesSchema,
	references: z.record(z.string(), resourceReference).optional(),
});

export type Database = PostgresJsDatabase<typeof schema>;
export type ServiceSettings = z.infer<typeof serviceSettingsSchema>;
export type Service = z.infer<typeof serviceInsertSchema>;
export type NewService = typeof services.$inferInsert;
export type Resource = z.infer<typeof resourceSelectSchema>;
export type NewResource = z.infer<typeof resourceInsertSchema>;
export type ServiceWithResources = Service & { resources: Resource[] };
export type ResourceReference = z.infer<typeof resourceReference>;
export type ResourceSchema = z.infer<typeof propertiesSchema>;
export type ResourceProperty = z.infer<typeof jsonSchema>;

export type SubmissionTableColumns = typeof submissionTableColumns;
export type ContentSecurityPolicyOptions = z.infer<typeof contentSecurityPolicySchema>;
