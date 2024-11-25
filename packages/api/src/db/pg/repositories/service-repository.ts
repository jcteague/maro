import type { ServiceRepository } from '~/types/repositories.js';
import type { Service, NewService } from '../index.js';
import { schema, type Database } from '../schema.js';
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
	getServices(): Promise<Service[]> {
		throw new Error('Method not implemented.');
	}
	async getService(id: string): Promise<Service | undefined> {
		this.server.log.debug(`Getting service with id ${id}`);
		return this.db.query.services.findFirst({ where: eq(schema.services.id, id) });
	}
	async createService(service: NewService): Promise<string> {
		this.log.debug('Creating service');
		// this.log.trace(this.db.)
		console.log('service rpository: database connection details', {
			host: this.server.config.DB_HOST,
			port: this.server.config.DB_PORT,
			username: this.server.config.DB_USER,
			password: this.server.config.DB_PASSWORD,
			database: this.server.config.DB_DATABASE_NAME,
		});
		const insertResponse = await this.db
			.insert(schema.services)
			.values(service)
			.returning({ id: schema.services.id });
		this.log.trace(insertResponse, 'insert response');
		return insertResponse[0].id;
	}
	updateService(service: Service): Promise<Service> {
		throw new Error('Method not implemented.');
	}
	deleteService(id: string): Promise<void> {
		throw new Error('Method not implemented.');
	}
}
