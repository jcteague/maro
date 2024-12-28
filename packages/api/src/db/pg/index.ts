import z, { ZodObject } from 'zod';
import { resources, type schema, services, type submissionTableColumns } from './schema.js';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

export interface JsonSchema {
	$schema?: string;
	$id?: string;
	title?: string;
	description?: string;
	type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
	format?: string;
	properties?: Record<string, JsonSchema>;
	required?: string[];
	additionalProperties?: boolean;
	patternProperties?: Record<string, JsonSchema>;
	dependencies?: Record<string, JsonSchema | string[]>;
	propertyNames?: JsonSchema;
	minProperties?: number;
	maxProperties?: number;
	allOf?: JsonSchema[];
	anyOf?: JsonSchema[];
	oneOf?: JsonSchema[];
	not?: JsonSchema;
	if?: JsonSchema;
	then?: JsonSchema;
	else?: JsonSchema;
}
const referenceType = z.union([
	z.literal('has_one'),
	z.literal('has_many'),
	z.literal('belongs_to'),
]);
const jsonSchemaType = z.union([
	z.literal('object'),
	z.literal('array'),
	z.literal('string'),
	z.literal('number'),
	z.literal('boolean'),
	z.literal('null'),
]);
export const jsonSchema: z.ZodType<JsonSchema> = z.object({
	$schema: z.string().optional(),
	$id: z.string().optional(),
	title: z.string().optional(),
	description: z.string().optional(),
	type: jsonSchemaType,
	properties: z
		.record(
			z.string(),
			z.lazy(() => jsonSchema),
		)
		.optional(),
	items: z.lazy(() => jsonSchema).optional(),
	required: z.array(z.string()).optional(),
	additionalProperties: z.boolean().optional(),
	enum: z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
	const: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional(),
	default: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional(),
	format: z.string().optional(),
	pattern: z.string().optional(),
	minLength: z.number().optional(),
	maxLength: z.number().optional(),
	minimum: z.number().optional(),
	maximum: z.number().optional(),
	uniqueItems: z.boolean().optional(),
	minItems: z.number().optional(),
	maxItems: z.number().optional(),
	multipleOf: z.number().optional(),
	not: z.lazy(() => jsonSchema).optional(),
	anyOf: z.array(z.lazy(() => jsonSchema)).optional(),
	allOf: z.array(z.lazy(() => jsonSchema)).optional(),
	oneOf: z.array(z.lazy(() => jsonSchema)).optional(),
	if: z.lazy(() => jsonSchema).optional(),
	// biome-ignore lint/suspicious/noThenProperty: <explanation>
	then: z.lazy(() => jsonSchema).optional(),
	else: z.lazy(() => jsonSchema).optional(),
});
const propertiesSchema = z.object({
	$schema: z.string().optional(),
	$id: z.string().optional(),
	title: z.string().optional(),
	description: z.string().optional(),
	properties: z.record(z.string(), jsonSchema).optional(),
	required: z.array(z.string()).optional(),
	additionalProperties: z.boolean().optional(),
	patternProperties: z.record(z.string(), jsonSchema).optional(),
	dependencies: z.record(z.string(), z.union([jsonSchema, z.array(z.string())])).optional(),
	propertyNames: jsonSchema.optional(),
	minProperties: z.number().optional(),
	maxProperties: z.number().optional(),
	allOf: z.array(jsonSchema).optional(),
	anyOf: z.array(jsonSchema).optional(),
	oneOf: z.array(jsonSchema).optional(),
	not: jsonSchema.optional(),
	if: jsonSchema.optional(),
	// biome-ignore lint/suspicious/noThenProperty: <explanation>
	then: jsonSchema.optional(),
	else: jsonSchema.optional(),
});

const resourceReference = z.object({
	field: z.string(),
	resource: z.string(),
	referenceType: referenceType,
	routeName: z.string(),
});

export const serviceInsertSchema = createInsertSchema(services);

export const serviceSelectSchema = createSelectSchema(services);
export const resourceInsertSchema = createInsertSchema(resources, {
	resourceSchema: propertiesSchema,
	references: z.record(z.string(), resourceReference).optional(),
});
export const resourceSelectSchema = createSelectSchema(resources, {
	resourceSchema: propertiesSchema,
	references: z.record(z.string(), resourceReference).optional(),
});

export type Database = PostgresJsDatabase<typeof schema>;

export type Service = z.infer<typeof serviceInsertSchema>;
export type NewService = typeof services.$inferInsert;
export type Resource = z.infer<typeof resourceSelectSchema>;
export type NewResource = z.infer<typeof resourceInsertSchema>;
export type ServiceWithResources = Service & { resources: Resource[] };
export type ResourceReference = z.infer<typeof resourceReference>;
export type ResourceSchema = z.infer<typeof propertiesSchema>;
export type ResourceProperty = z.infer<typeof jsonSchema>;

export type SubmissionTableColumns = typeof submissionTableColumns;
