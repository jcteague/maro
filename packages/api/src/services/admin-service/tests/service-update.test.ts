import Fastify, { type FastifyInstance } from 'fastify';
import { buildApp } from '~/app.js';
import postgres, { type Sql } from 'postgres';
import { inject } from 'vitest';
import { NewServiceFixture } from '~/test-config/fixtures.js';

describe('Update Service', () => {
	let app: FastifyInstance;
	let sql: Sql;
	beforeAll(async () => {
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		app = await buildApp(Fastify());
	});
	afterAll(async () => {
		await sql.end();
		await app.close();
	});

	it('should update an existing service', async () => {
		const service = NewServiceFixture.create();
		const [{ id, urlPrefix }] =
			await sql`INSERT INTO services ${sql(service, 'name', 'urlPrefix')} RETURNING *`;

		const updatedService = { id, urlPrefix, name: 'Updated Service' };
		const response = await app.inject({
			method: 'PUT',
			url: '/service',
			payload: updatedService,
		});
		console.log('response', response.body);
		console.log({ updatedService });

		expect(response.statusCode).toBe(200);
	});
});
