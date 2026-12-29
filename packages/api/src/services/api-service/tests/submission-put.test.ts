import { inject } from 'vitest';
import { createService } from './shared.js';
import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import type { Resource } from '~/db/pg/index.js';
import postgres from 'postgres';
import { buildApp } from '~/app.js';
import Fastify from 'fastify';
import { resourceSubmissionTableName } from '~/shared/resource-table-name.js';

describe('api submission put', async () => {
	let app: FastifyInstance;
	let sql: Sql;
	let resource: Resource;
	let cleanupInit: () => Promise<void>;
	beforeAll(async () => {
		const { service, resources, cleanup } = await createService();
		cleanupInit = cleanup;
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME as string;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });
		resource = resources[0];

		app = await buildApp(Fastify());
	});
	afterAll(async () => {
		await sql.end();
		await cleanupInit();
		await app.close();
	});
	const createSubmission = async (field: string) => {
		const response = await app.inject({
			method: 'POST',
			url: resourceUrl(),
			payload: { field },
		});
		expect(response.statusCode).toBe(201);
		return response.body;
	};
	const resourceUrl = () => `/test/${resource.resourceName.toLocaleLowerCase()}`;

	it('should save the submitted fields', async () => {
		const id = await createSubmission('original value');

		const update = await app.inject({
			method: 'PUT',
			url: resourceUrl(),
			payload: { id, field: 'updated value' },
		});
		expect(update.statusCode).toBe(200);

		const [saved] = await sql`select data from ${sql(resourceSubmissionTableName(resource))}
			where id = ${id}`;
		expect(saved.data).toEqual({ field: 'updated value' });
	});
	it('should return the updated resource in the same shape as GET', async () => {
		const id = await createSubmission('original value');

		const update = await app.inject({
			method: 'PUT',
			url: resourceUrl(),
			payload: { id, field: 'updated value' },
		});
		const get = await app.inject({ method: 'GET', url: `${resourceUrl()}/${id}` });

		expect(update.json().data).toMatchObject({ id, field: 'updated value' });
		expect(update.json()).toEqual(get.json());
	});
	it('should only update the submission with the given id', async () => {
		const id = await createSubmission('original value');
		const otherId = await createSubmission('other value');

		await app.inject({
			method: 'PUT',
			url: resourceUrl(),
			payload: { id, field: 'updated value' },
		});

		const other = await app.inject({ method: 'GET', url: `${resourceUrl()}/${otherId}` });
		expect(other.json().data.field).toBe('other value');
	});
	it('should return 404 if the resource does not exist', async () => {
		const update = await app.inject({
			method: 'PUT',
			url: resourceUrl(),
			payload: { id: 'bad', field: 'field value' },
		});
		expect(update.statusCode).toBe(404);
	});
	it('should return 400 if the id is missing', async () => {
		const update = await app.inject({
			method: 'PUT',
			url: resourceUrl(),
			payload: { field: 'field value' },
		});
		expect(update.statusCode).toBe(400);
	});
	it('should return 400 if a field has the wrong type', async () => {
		const id = await createSubmission('original value');
		const update = await app.inject({
			method: 'PUT',
			url: resourceUrl(),
			payload: { id, field: { nested: 'object' } },
		});
		expect(update.statusCode).toBe(400);
	});
});
