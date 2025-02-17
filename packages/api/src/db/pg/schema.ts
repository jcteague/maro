import { name, relations, type SQL, sql } from 'drizzle-orm';
import { pgTable, text, varchar, timestamp, jsonb, customType } from 'drizzle-orm/pg-core';
import type { ResourceSchema, ResourceReference, ServiceSettings } from './index.js';
import type {} from '@fastify/helmet';

import z from 'zod';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { C } from 'vitest/dist/chunks/environment.LoooBwUu.js';

const xid = customType<{ data: string; notNull: true; default: true }>({
	dataType() {
		return 'public.xid';
	},
});

export const primaryKeyField = () => xid('id').primaryKey().default(sql`xid()`);

export const submissionTableColumns = {
	id: primaryKeyField(),
	data: jsonb('data').notNull(),
	metadata: jsonb('metadata'),
	createdAt: timestamp('created_at').notNull().default(sql`current_timestamp`),
	updatedAt: timestamp('updated_at').notNull().default(sql`current_timestamp`),
};

export const services = pgTable('services', {
	id: primaryKeyField(),
	name: text('name').notNull(),
	urlPrefix: text('url_prefix'),
	settings: jsonb('service_settings').$type<ServiceSettings>(),
});

export const resources = pgTable('resources', {
	id: primaryKeyField(),
	serviceId: text('service_id')
		.notNull()
		.references(() => services.id),
	title: text('title').notNull(),
	resourceName: text('resource_name').notNull(),
	resourceSchema: jsonb('resource_schema').$type<ResourceSchema>().notNull(),
	references: jsonb('references').$type<Record<string, ResourceReference>>(),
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
