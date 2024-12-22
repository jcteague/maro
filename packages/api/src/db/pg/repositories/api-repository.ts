import type { FastifyBaseLogger, FastifyRequest } from 'fastify';
import type { Database, Resource, ResourceColumnWithReferences, Service } from '../index.js';
import { submissionTableColumns } from '../schema.js';
import { resourceSubmissionTableName } from '~/shared/resource-table-name.js';
import { type PgTable, pgTable } from 'drizzle-orm/pg-core';
import { eq, getTableColumns, sql } from 'drizzle-orm';
import type {
	JsonObject,
	NewSubmission,
	Submission,
	SubmissionResponse,
} from '~/types/service-response.js';
import { mapSubmissionData } from '~/db/shared/map-submission-data.js';

export const ErrorCodes = {
	BAD_REQUEST: 400,
	NOT_FOUND: 404,
	SERVER_ERROR: 500,
} as const;
export type RepositoryErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];
export type RepositoryResponse<T> =
	| { success: true; data: T; errorCode?: never }
	| { success: false; errorCode: RepositoryErrorCode; data?: never };
const successResponse = <T>(data: T): RepositoryResponse<T> => ({
	success: true,
	data,
});
const errorResponse = <T>(errorCode: RepositoryErrorCode): RepositoryResponse<T> => ({
	success: false,
	errorCode,
});
export type SubmissionRepositoryResponse<T> = Promise<RepositoryResponse<T>>;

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

	async saveSubmission(data: NewSubmission): SubmissionRepositoryResponse<string> {
		this.logger.debug('Saving resource data');
		this.logger.trace(data, 'resource data');
		const columns = getTableColumns(this.tableSchema);
		const [insertResponse] = await this.db
			.insert(this.tableSchema)
			.values(data)
			.returning({ id: columns.id });

		this.logger.trace(insertResponse, 'insert response');
		return successResponse(insertResponse.id as string);
	}
	async updateSubmissioData(data: Submission): SubmissionRepositoryResponse<Submission> {
		const { id, ...updateData } = data;
		this.logger.debug('updating submission');
		const columns = getTableColumns(this.tableSchema);
		const [updatedData] = (await this.db
			.update(this.tableSchema)
			.set(updateData)
			.where(eq(columns.id, id))
			.returning()) as unknown as Submission[];
		this.logger.trace(updatedData, 'update response');
		if (!updatedData) {
			return errorResponse(ErrorCodes.NOT_FOUND);
		}
		return successResponse(updatedData);
	}

	async getSubmission(id: string): SubmissionRepositoryResponse<SubmissionResponse> {
		this.logger.debug('Getting resource data');
		const columns = getTableColumns(this.tableSchema);
		const data = (await this.db
			.select()
			.from(this.tableSchema)
			.where(eq(columns.id, id))) as unknown as Submission[];

		this.logger.trace(data, 'resource data');
		if (data.length === 0) {
			return errorResponse(ErrorCodes.NOT_FOUND);
		}
		return successResponse(mapSubmissionData(data)[0]);
	}
	async getSubmissions(): SubmissionRepositoryResponse<Submission[]> {
		this.logger.debug('Getting submission list');
		const columns = getTableColumns(this.tableSchema);
		const submissions = (await this.db.select().from(this.tableSchema)) as unknown as Submission[];
		// .where(eq(columns.id, id))) as unknown as NewSubmission[];

		this.logger.trace(submissions, 'submission list data');

		return successResponse(submissions);
	}
	async deleteSubmission(id: string): SubmissionRepositoryResponse<{ id: string }> {
		this.logger.debug('Deleting submission');
		const columns = getTableColumns(this.tableSchema);
		const [deleted] = (await this.db
			.delete(this.tableSchema)
			.where(eq(columns.id, id))
			.returning({ id: columns.id })) as unknown as { id: string }[];
		this.logger.trace(deleted, 'delete response');
		if (!deleted) {
			return errorResponse(ErrorCodes.NOT_FOUND);
		}
		return successResponse(deleted);
	}
	async getNestedSubmissions(
		parentId: string,
		nestedColumn: ResourceColumnWithReferences,
	): SubmissionRepositoryResponse<Submission[]> {
		this.logger.info('Getting nested submissions');
		const columns = getTableColumns(this.tableSchema);
		const referencedField = nestedColumn.references.field;
		this.logger.debug(
			{ parentId, referencedField, nestedTable: this.tableName },
			'nested submission params',
		);
		const nestedData = (await this.db
			.select()
			.from(this.tableSchema)
			.where(sql`data->>'${sql.raw(referencedField)}' = ${parentId}`)) as unknown as Submission[];
		this.logger.trace(nestedData, 'nested submission data');

		return successResponse(nestedData);
	}
}
export default ApiRepository;
