import type { FastifyInstance } from 'fastify';
import type { Sql } from 'postgres';
import postgres from 'postgres';
import { inject } from 'vitest';
import { buildApp } from '~/app.js';
import type { Resource, Service } from '~/db/pg/index.js';
import { NewServiceFixture, ResourceFixtureBuilder } from '~/test-config/fixtures.js';
import { truncateTables } from '~/test-config/shared.js';

const createResourceFixture = (sql: Sql) => {};

describe('Create Resource', () => {
	let app: FastifyInstance;
	let sql: Sql;
	let service: Service;
	let resourceFixture: Resource;
	beforeAll(async context => {
		console.log('*** post resource test: dbName', process.env.DB_DATABASE_NAME);
		const dbConfig = inject('pgConfig');
		dbConfig.database = process.env.DB_DATABASE_NAME;
		sql = postgres({ ...dbConfig, port: Number(dbConfig.port), transform: postgres.camel });

		[service] = await sql<
			Service[]
		>`insert into services ${sql(NewServiceFixture.create())} returning *`;
		console.log('*** created service', service);

		app = await buildApp();
	});
	beforeEach(async () => {
		await sql`Drop table if exists user_submissions`;
		console.log('*** dropped submissions table');
		resourceFixture = ResourceFixtureBuilder({ resourceName: 'user', serviceId: service.id })
			.withSchema({
				properties: {
					name: { type: 'string' },
					password: { type: 'string' },
				},
				required: ['password'],
			})
			.build();
	});
	afterAll(async () => {
		sql.end();
		await app.close();
	});

	it('should create the resource', async () => {
		console.log('*** create resource test');
		const response = await app.inject({
			method: 'POST',
			url: '/resource',
			payload: resourceFixture,
		});
		console.log('create resource body', response.body);

		expect(response.statusCode).toBe(201);
		expect(response.body).toBeTypeOf('string');
		app.log.trace('*** response.body', response.body);
		const resource = await sql<Resource[]>`select * from resources where id = ${response.body}`;
		console.log('*** fetched resource', resource);
		expect(resource.length).toBe(1);
	});
	it('should throw an error if the service does not exist', async () => {
		resourceFixture.serviceId = 'invalid-service-id';
		const response = await app.inject({
			method: 'POST',
			url: '/resource',
			payload: resourceFixture,
		});

		expect(response.statusCode).toBe(500);
	});

	it('should return 500 if submission table already exists', async () => {
		await sql`create table user_submissions (id serial primary key)`;
		const response = await app.inject({
			method: 'POST',
			url: '/resource',
			payload: resourceFixture,
		});

		expect(response.statusCode).toBe(500);
	});
});
