import { name, relations, type SQL, sql } from 'drizzle-orm';
import { pgTable, text, varchar, timestamp, jsonb, customType } from 'drizzle-orm/pg-core';
import type { ResourceColumn } from './index.js';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

const xid = customType<{ data: string; notNull: true; default: true }>({
	dataType() {
		return 'public.xid';
	},
});

export const primaryKeyField = () => xid('id').primaryKey().default(sql`xid()`);

export const services = pgTable('services', {
	id: primaryKeyField(),
	name: text('name').notNull(),
	urlPrefix: text('urlPrefix'),
});

export const resources = pgTable('resources', {
	id: primaryKeyField(),
	serviceId: text('service_id').references(() => services.id),
	title: text('title').notNull(),
	resourceName: text('resourceName').notNull(),
	columns: jsonb('columns').$type<Array<ResourceColumn>>().notNull(),
});

export const serviceRelations = relations(services, ({ many }) => ({
	resources: many(resources),
}));

export const resourceRelations = relations(resources, ({ one }) => ({
	service: one(services, { fields: [resources.serviceId], references: [services.id] }),
}));

export const schema = {
	services,
	resources,
	serviceRelations,
	resourceRelations,
};

export const serviceInsertSchema = createInsertSchema(services);


export const serviceSelectSchema = createSelectSchema(services);
export const resourceInsertSchema = createInsertSchema(resources);
export const resourceSelectSchema = createSelectSchema(resources);

export type Database = PostgresJsDatabase<typeof schema>;
