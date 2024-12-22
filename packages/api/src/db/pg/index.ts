import z, { ZodObject } from 'zod';
import { resources, type schema, services, submissionTableColumns } from './schema.js';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

const referenceType = z.union([
	z.literal('has_one'),
	z.literal('has_many'),
	z.literal('belongs_to'),
]);

const columnSchema = z
	.object({
		$schema: z.string().optional(),
		$id: z.string().optional(),
		title: z.string().optional(),
		description: z.string().optional(),
		type: z.union([
			z.literal('object'),
			z.literal('array'),
			z.literal('string'),
			z.literal('number'),
			z.literal('boolean'),
			z.literal('null'),
		]),
		properties: z
			.record(
				z.string(),
				z.lazy(() => columnSchema),
			)
			.optional(),
		items: z.lazy(() => columnSchema).optional(),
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
		not: z.lazy(() => columnSchema).optional(),
		anyOf: z.array(z.lazy(() => columnSchema)).optional(),
		allOf: z.array(z.lazy(() => columnSchema)).optional(),
		oneOf: z.array(z.lazy(() => columnSchema)).optional(),
		if: z.lazy(() => columnSchema).optional(),
		// biome-ignore lint/suspicious/noThenProperty: <explanation>
		then: z.lazy(() => columnSchema).optional(),
		else: z.lazy(() => columnSchema).optional(),
	})
	.refine(
		data => {
			if (data.type === 'object' && !data.properties) {
				return false;
			}
			return true;
		},
		{
			message: "properties is required when type is 'object'",
			path: ['properties'],
		},
	);

const columnReference = z.object({
	referenceType: referenceType,
	routeName: z.string(),
	resource: z.string(),
	field: z.string(),
});
export const resourceColumnSchema = z.object({
	name: z.string(),
	required: z.boolean().optional(),
	references: columnReference.optional(),
	default: z.string().optional(),
	schema: columnSchema,
});

export const serviceInsertSchema = createInsertSchema(services);

export const serviceSelectSchema = createSelectSchema(services);
export const resourceInsertSchema = createInsertSchema(resources, {
	columns: z.array(resourceColumnSchema),
});
export const resourceSelectSchema = createSelectSchema(resources, {
	columns: z.array(resourceColumnSchema),
});

export type Database = PostgresJsDatabase<typeof schema>;

export type Service = z.infer<typeof serviceInsertSchema>;
export type NewService = typeof services.$inferInsert;
export type Resource = z.infer<typeof resourceInsertSchema>;
export type NewResource = typeof resources.$inferInsert;
export type ServiceWithResources = Service & { resources: Resource[] };
export type ColumnSchema = z.infer<typeof columnSchema>;
export type ColumnReference = z.infer<typeof columnReference>;
export type ResourceColumn = z.infer<typeof resourceColumnSchema>;
export type ResourceColumnWithReferences = Omit<ResourceColumn, 'references'> & { references: ColumnReference };

export type SubmissionTableColumns = typeof submissionTableColumns;
