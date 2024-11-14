CREATE TABLE IF NOT EXISTS "resources" (
	"id" public.xid PRIMARY KEY DEFAULT xid() NOT NULL,
	"service_id" public.xid,
	"title" text NOT NULL,
	"resourceName" text NOT NULL,
	"columns" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "services" (
	"id" public.xid PRIMARY KEY DEFAULT xid() NOT NULL,
	"name" text NOT NULL,
	"urlPrefix" text
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "resources" ADD CONSTRAINT "resources_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
