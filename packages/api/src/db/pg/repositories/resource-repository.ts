import type { ResourceRepository } from '~/types/repositories.js';
import type { Database } from '../schema.js';
import type { FastifyInstance } from 'fastify';
import type { NewResource, Resource } from '../index.js';

export class PgResourceRepository implements ResourceRepository {
	constructor(
		private db: Database,
		private server: FastifyInstance,
	) {}

	async createResource(resource: NewResource): Promise<string> {
		throw new Error('Method not implemented.');
	}
	async getResource(id: string): Promise<Resource | undefined> {
		throw new Error('Method not implemented.');
	}

	async getResources(): Promise<Resource[]> {
		throw new Error('Method not implemented.');
	}
	async updateResource(resource: Resource): Promise<Resource> {
		throw new Error('Method not implemented.');
	}
	async deleteResource(id: string): Promise<void> {
		throw new Error('Method not implemented.');
	}
}
