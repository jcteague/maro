import { name, relations, sql } from 'drizzle-orm';
import { pgTable, text, varchar, timestamp, jsonb, customType, } from 'drizzle-orm/pg-core';
import type { ResourceColumn } from './index.js';

const xid = customType<{notNull:true, default:true }>({
  dataType(){ return 'public.xid'},

})
export const idField = (name: string) => xid(name);

export const primaryKeyField = () =>
  xid('id').primaryKey().default(sql`xid()`)


export const services = pgTable('services', {
  id: primaryKeyField(),
  name: text('name').notNull(),
  urlPrefix: text('urlPrefix'),
});



export const resources = pgTable('resources', {
  id: primaryKeyField(),
  serviceId: idField('service_id').references(() => services.id),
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

