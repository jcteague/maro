export default {
	/*
    id: primaryKeyField(),
	serviceId: text('service_id').references(() => services.id),
	title: text('title').notNull(),
	resourceName: text('resourceName').notNull(),
	columns: jsonb('columns').$type<Array<ResourceColumn>>().notNull(),
    */
	async up(sql) {
		await sql`
            CREATE TABLE IF NOT EXISTS "services" (
                "id" public.xid PRIMARY KEY DEFAULT xid() NOT NULL,
                "name" text NOT NULL,
                "url_prefix" text
            );
        `;
		await sql`
            CREATE TABLE IF NOT EXISTS "resources" (
                "id" public.xid PRIMARY KEY DEFAULT xid() NOT NULL,
                "title" text NOT NULL,
                "resource_name" text NOT NULL,
                "resource_schema" jsonb,
                "references" jsonb,
                "service_id" public.xid
            );
        `;
		await sql`
            ALTER TABLE "resources"
            ADD CONSTRAINT "resources_service_id_fkey"
            FOREIGN KEY ("service_id")
            REFERENCES "services" ("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION;
        `;
	},
	async down(sql) {
		await sql`
            ALTER TABLE "resources"
            DROP CONSTRAINT IF EXISTS "resources_service_id_fkey";
        `;
		await sql`
            DROP TABLE IF EXISTS "resources";
        `;
		await sql`
            DROP TABLE IF EXISTS "services";
        `;
	},
};
