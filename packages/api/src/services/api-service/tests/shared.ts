import Fastify, { type FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import fastifyEnv from '@fastify/env';
import type { Resource, ServiceSettings } from '~/db/pg/index.js';
import { NewServiceFixture, ResourceFixtureBuilder } from '~/test-config/fixtures.js';
import adminService from '~/services/admin-service/app.js';
import dbPlugin from '~/plugins/database-plugin.js';
import { envSchema } from '~/env.js';

export async function createService({
	urlPrefix = 'test',
	settings,
}: { urlPrefix?: string; settings?: ServiceSettings } = {}) {
	const adminApp = Fastify();
	await adminApp.register(fastifyEnv, { schema: envSchema, dotenv: true });
	await adminApp.register(dbPlugin);

	const service = NewServiceFixture.create({ name: 'api', urlPrefix, settings });
	try {
		await adminApp.register(fp(adminService));
		const response = await adminApp.inject({ method: 'POST', url: '/service', payload: service });
		const serviceId = response.body;
		service.id = serviceId;

		const resources: Resource[] = [
			ResourceFixtureBuilder({ serviceId, title: 'ResourceA' })
				.withSchema({
					properties: {
						field: { type: 'string' },
					},

					additionalProperties: false,
				})
				.build(),
			ResourceFixtureBuilder({ serviceId, title: 'ResourceB' })
				.withSchema({
					properties: {
						field: { type: 'string' },
					},

					additionalProperties: false,
				})
				.build(),
		];

		for (const resource of resources) {
			const response = await adminApp.inject({ method: 'POST', url: '/resource', body: resource });

			resource.id = response.body;
		}
		const cleanup = async () => adminApp.close();

		// await adminApp.close();
		return { service, resources, cleanup };
	} catch (err) {
		console.error(err);
		throw err;
	}
}

export async function createTaskService(urlPrefix = 'tasks') {
	const adminApp = Fastify();
	await adminApp.register(fastifyEnv, { schema: envSchema, dotenv: true });
	await adminApp.register(dbPlugin);
	await adminApp.register(fp(adminService));

	const service = NewServiceFixture.create({ urlPrefix, name: 'task service' });
	const response = await adminApp.inject({ method: 'POST', url: '/service', payload: service });
	const serviceId = response.body;
	service.id = serviceId;

	const userResource = ResourceFixtureBuilder({ serviceId, resourceName: 'user' })
		.withSchema({
			properties: {
				firstName: { type: 'string' },
				lastName: { type: 'string' },
			},
		})
		.withReferences({
			tasks: {
				resource: 'task',
				field: 'assignedTo',
				referenceType: 'has_many',
				routeName: 'tasks',
			},
		})
		.build();
	const taskResource = ResourceFixtureBuilder({ serviceId, resourceName: 'task' })
		.withSchema({
			required: ['title', 'completed', 'assignedTo'],
			properties: {
				title: { type: 'string' },
				completed: { type: 'boolean' },
				assignedTo: { type: 'string' },
			},
		})
		.withReferences({
			assignedTo: {
				resource: 'user',
				field: 'id',
				referenceType: 'belongs_to',
				routeName: 'assignedUser',
			},
		})

		// 	{
		// 		name: 'assignedTo',
		// 		schema: { type: 'string' },
		// 		references: {
		// 			resource: 'user',
		// 			field: 'id',
		// 			referenceType: 'belongs_to',
		// 			routeName: 'assignedUser',
		// 		},
		// 	},
		// ])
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
