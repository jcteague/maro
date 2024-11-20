import type { Logger } from 'drizzle-orm';
import type { FastifyBaseLogger } from 'fastify';

export class FastifyLogger implements Logger {
	logger: FastifyBaseLogger;
	constructor(logger: FastifyBaseLogger) {
		this.logger = logger;
	}
	logQuery(query: string, params: unknown[]): void {
		this.logger.trace({ query, params }, 'Query');
	}
}
