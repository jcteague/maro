import Fastify, { type FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import type { Resource } from '~/db/pg/index.js';
import { NewServiceFixture, ResourceFixtureBuilder } from '~/test-config/fixtures.js';
import adminService from '~/services/admin-service/app.js';
import dbPlugin from '~/plugins/database-plugin.js';
import { envSchema } from '~/env.js';

export async function createService(urlPrefix = 'test') {
	console.log('*** starting up new fastify app for service');
	const adminApp = Fastify();
	await adminApp.register(fastifyEnv, { schema: envSchema, dotenv: true });
	await adminApp.register(dbPlugin);
	await adminApp.register(fp(adminService));

	const service = NewServiceFixture.create({ urlPrefix });
	const response = await adminApp.inject({ method: 'POST', url: '/service', payload: service });
	const serviceId = response.body;
	service.id = serviceId;

	const resources: Resource[] = [
		ResourceFixtureBuilder({ serviceId }).build(),
		ResourceFixtureBuilder({ serviceId }).build(),
	];
	for (const resource of resources) {
		const response = await adminApp.inject({ method: 'POST', url: '/resource', body: resource });
		console.log('*** resource post response', response.body);

		resource.id = response.body;
	}
	const cleanup = async () => adminApp.close();

	// await adminApp.close();
	return { service, resources, cleanup };
}

export async function createTaskService(urlPrefix = 'tasks') {
	console.log('*** starting up new fastify app for service with related columns');
	const adminApp = Fastify();
	await adminApp.register(fastifyEnv, { schema: envSchema, dotenv: true });
	await adminApp.register(dbPlugin);
	await adminApp.register(fp(adminService));

	const service = NewServiceFixture.create({ urlPrefix, name: 'task service' });
	const response = await adminApp.inject({ method: 'POST', url: '/service', payload: service });
	const serviceId = response.body;
	service.id = serviceId;

	const userResource = ResourceFixtureBuilder({ serviceId, resourceName: 'user' })
		.withColumns([
			{
				name: 'firstName',
				schema: { type: 'string' },
				required: true,
			},
			{
				name: 'lastName',
				schema: { type: 'string' },
				required: true,
			},
			{
				name: 'tasks',
				schema: { type: 'array' },
				references: {
					resource: 'task',
					field: 'assignedTo',
					referenceType: 'has_many',
					routeName: 'tasks',
				},
			},
		])
		.build();
	const taskResource = ResourceFixtureBuilder({ serviceId, resourceName: 'task' })
		.withColumns([
			{
				name: 'title',
				schema: { type: 'string' },
				required: true,
			},
			{
				name: 'completed',
				schema: { type: 'boolean' },
				required: true,
			},
			{
				name: 'assignedTo',
				schema: { type: 'string' },
				references: {
					resource: 'user',
					field: 'id',
					referenceType: 'belongs_to',
					routeName: 'assignedUser',
				},
			},
		])
		.build();
	const userResourceResponse = await adminApp.inject({
		method: 'POST',
		url: '/resource',
		body: userResource,
	});
	userResource.id = userResourceResponse.body;
	const taskResourceResponse = await adminApp.inject({
		method: 'POST',
		url: '/resource',
		body: taskResource,
	});
	taskResource.id = taskResourceResponse.body;

	const cleanup = async () => adminApp.close();

	return { service, resources: [userResource, taskResource], cleanup };
}
