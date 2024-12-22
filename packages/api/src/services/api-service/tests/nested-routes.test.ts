import type { FastifyInstance } from 'fastify';
import type { Resource } from '~/db/pg/index.js';
import { createTaskService } from './shared.js';
import { buildApp } from '~/app.js';

describe('nested routes', () => {
	const urlPrefix = 'test';
	let taskApp: FastifyInstance;

	let resources: Resource[];
	let cleanupService: () => Promise<void>;
	beforeAll(async () => {
		const { resources: createdResources, cleanup } = await createTaskService(urlPrefix);
		cleanupService = cleanup;
		resources = createdResources;
		taskApp = await buildApp();
	});
	afterAll(async () => {
		cleanupService();
		await taskApp.close();
	});
	it('should have nested routes for the service and resources', async () => {
		const [userResource, taskResource] = resources;
		console.dir(resources, { depth: 5 });
		const userTaskReference = userResource.columns.find(
			column => column.name === 'tasks',
		)?.references;
		const taskAssignedReference = taskResource.columns.find(
			column => column.name === 'assignedTo',
		)?.references;
		const userResourceName = userResource.resourceName.toLocaleLowerCase();
		const taskResourceName = taskResource.resourceName.toLocaleLowerCase();

		expect(
			taskApp.hasRoute({
				url: `/${urlPrefix}/${userResourceName}/:parentId/${userTaskReference?.routeName}`,
				method: 'GET',
			}),
		).toBeTruthy();

		expect(
			taskApp.hasRoute({
				url: `/${urlPrefix}/${taskResourceName}/:parentId/${taskAssignedReference?.routeName}`,
				method: 'GET',
			}),
		).toBeTruthy();
	});
});
