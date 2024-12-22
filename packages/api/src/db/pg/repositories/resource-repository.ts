import type { ResourceRepository } from '~/types/repositories.js';

import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { NewResource, Resource, Database } from '../index.js';
import { schema } from '../schema.js';
import { count, eq, sql } from 'drizzle-orm';
import { resourceSubmissionTableName } from '~/shared/resource-table-name.js';

export class PgResourceRepository implements ResourceRepository {
	log: FastifyBaseLogger;
	constructor(
		private db: Database,
		private server: FastifyInstance,
	) {
		this.log = server.log.child({ module: 'resource-repository' });
	}

	private async checkServiceExists(serviceId: string) {
		const { services } = schema;
		const countResult = await this.db
			.select({ count: count() })
			.from(services)
			.where(eq(services.id, serviceId))
			.execute();

		return countResult[0].count > 0;
	}
	private async checkResourceTableExists(resource: Resource): Promise<boolean> {
		const submissionTableName = resourceSubmissionTableName(resource);
		const result = await this.db.execute(sql`
        SELECT EXISTS (
            SELECT 1 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = ${submissionTableName}
        );
    `);
		this.log.trace(result[0], 'checkSubmissionTableExists result');
		return result[0].exists as boolean;
	}

	async createResource(resource: NewResource): Promise<string | undefined> {
		this.log.debug('Creating resource');
		const serviceExists = await this.checkServiceExists(resource.serviceId);
		if (!serviceExists) {
			this.log.error({ serviceId: resource.serviceId }, 'Service does not exist');
			throw new Error('Service does not exist');
		}
		const submissionTableExists = await this.checkResourceTableExists(resource as Resource);
		if (submissionTableExists) {
			this.log.error({ resource }, 'Submission table already exists');
			throw new Error('Submission table already exists');
		}

		return this.db.transaction<string>(async tx => {
			this.log.trace('creating resource');
			try {
				const [insertedResource] = await tx
					.insert(schema.resources)
					.values(resource)
					.returning({ id: schema.resources.id })
					.execute();
				this.log.trace('creating submission table');
				const createTableStmt = `
                    CREATE TABLE ${resourceSubmissionTableName(resource as Resource)} (
                        "id" public.xid PRIMARY KEY DEFAULT xid() NOT NULL,
                        data JSONB,
                        metadata JSONB,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    );
                `;
				await tx.execute(sql.raw(createTableStmt));
				return insertedResource.id;
			} catch (error) {
				this.log.error(error, 'error creating resource');
				await tx.rollback();

				throw error;
			}
		});
	}
	async getResource(id: string): Promise<Resource | undefined> {
		this.log.debug(`Getting resource with id ${id}`);
		const resource = await this.db.query.resources.findFirst({
			where: eq(schema.resources.id, id),
		});
		this.log.trace(resource, 'fetched resource');
		return resource;
	}

	async getResources(): Promise<Resource[]> {
		this.log.info('Getting resources');
		const resources = await this.db.query.resources.findMany();
		return resources;
	}
	async getResourcesForService(serviceId: string): Promise<Resource[]> {
		this.log.info('Getting resources for service');
		const resources = await this.db.query.resources.findMany({
			where: eq(schema.resources.serviceId, serviceId),
		});
		return resources;
	}
	async updateResource(resource: Resource): Promise<Resource | undefined> {
		this.log.info('Updating resource');
		this.log.debug(resource, 'resource to update');
		const { id, ...resourceData } = resource;
		const updatedResource = await this.db
			.update(schema.resources)
			.set(resourceData)
			.where(eq(schema.resources.id, id))
			.returning()
			.execute();
		this.log.trace(updatedResource, 'resource update response');

		return updatedResource?.[0];
	}
	async deleteResource(id: string): Promise<void> {
		throw new Error('Method not implemented.');
	}
}
