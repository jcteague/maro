import type { FastifyBaseLogger, FastifyRequest } from 'fastify';
import type { Database, Resource, Service } from '../index.js';
import { submissionTableColumns } from '../schema.js';
import { resourceSubmissionTableName } from '~/shared/resource-table-name.js';
import { type PgTable, pgTable } from 'drizzle-orm/pg-core';
import { getTableColumns } from 'drizzle-orm';
import type { ResourceData } from '~/db/index.js';

class ApiRepository {
	logger: FastifyBaseLogger;
	tableName: string;
	tableSchema: PgTable;
	db: Database;
	constructor(
		private req: FastifyRequest,
		private service: Service,
		private resource: Resource,
	) {
		this.logger = req.log.child({ module: 'ApiRepository' });
		this.db = req.db;
		this.tableName = resourceSubmissionTableName(resource);
		this.tableSchema = pgTable(this.tableName, submissionTableColumns);
	}
	async saveResourceData(data: ResourceData): Promise<string> {
		this.logger.debug('Saving resource data');
		this.logger.trace(data, 'resource data');
		const columns = getTableColumns(this.tableSchema);
		const [insertResponse] = await this.db
			.insert(this.tableSchema)
			.values(data)
			.returning({ id: columns.id });

		this.logger.trace(insertResponse, 'insert response');
		return insertResponse.id as string;
	}
}
export default ApiRepository;
