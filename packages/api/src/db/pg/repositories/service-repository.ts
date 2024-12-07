import type { ServiceRepository } from '~/types/repositories.js';
import type { Service, NewService, Database, ServiceWithResources } from '../index.js';
import { schema } from '../schema.js';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';

export class PgServiceRepository implements ServiceRepository {
	private log: FastifyBaseLogger;
	constructor(
		private db: Database,
		private server: FastifyInstance,
	) {
		this.log = server.log.child({ module: 'service-repository' });
	}
	getServicesWithResources(): Promise<ServiceWithResources[]> {
		return this.db.query.services.findMany({ with: { resources: true } });
	}
	getServices(): Promise<Service[]> {
		throw new Error('Method not implemented.');
	}
	async getService(id: string): Promise<Service | undefined> {
		this.server.log.debug(`Getting service with id ${id}`);
		const service = await this.db.query.services.findFirst({ where: eq(schema.services.id, id) });
		this.log.trace(service, 'service');
		return service;
	}
	async createService(service: NewService): Promise<string> {
		this.log.debug('Creating service');

		const insertResponse = await this.db
			.insert(schema.services)
			.values(service)
			.returning({ id: schema.services.id });
		this.log.trace(insertResponse, 'insert response');
		return insertResponse[0].id;
	}
	async updateService(service: Service): Promise<Service | undefined> {
		this.log.info('Updating service');
		this.log.debug(service, 'service to update');
		const { id, ...serviceData } = service;
		try {
			const updatedService = await this.db
				.update(schema.services)
				.set(serviceData)
				.where(eq(schema.services.id, id))
				.returning();
			this.log.trace(updatedService, 'updated service');
			console.log('*** service updated', updatedService);
			if (updatedService.length === 0) {
				this.log.error({ id }, 'Service not found');
				return undefined;
			}
			this.log.trace(updatedService[0], 'updated service');
			return updatedService[0];
		} catch (error) {
			console.log(error);
			throw error;
		}
	}
	deleteService(id: string): Promise<void> {
		throw new Error('Method not implemented.');
	}
}
