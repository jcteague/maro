import type { FastifyInstance } from 'fastify';
import type { Resource } from '~/db/pg/index.js';
import { createTaskService } from './shared.js';
import { buildApp } from '~/app.js';
const urlPrefix = 'test';
describe('nested route submissions', () => {
	let taskApp: FastifyInstance;

	let resources: Resource[];
	let cleanupService: () => Promise<void>;
	let data: { user1Id: string; task1Id: string; user2Id?: string; task2Id?: string };
	beforeAll(async () => {
		const { resources: createdResources, cleanup } = await createTaskService(urlPrefix);
		cleanupService = cleanup;
		resources = createdResources;
		taskApp = await buildApp();
		data = await createData(taskApp);
	});
	afterAll(async () => {
		cleanupService();
		await taskApp.close();
	});
	it('should return data for has_many reference columns', async () => {
		const response = await taskApp.inject({
			method: 'GET',
			url: `/${urlPrefix}/user/${data.user1Id}/tasks`,
		});
		console.log('*** response', response.body);

		expect(response.statusCode).toBe(200);
		expect(response.json().length).toBe(2);
	});
	it('should return nested object for belongs_to reference columns', async () => {
		const response = await taskApp.inject({
			method: 'GET',
			url: `/${urlPrefix}/task/${data.task1Id}/assignedUser`,
		});
		console.log('*** response', response.body);

		expect(response.statusCode).toBe(200);
	});
});

async function createData(app: FastifyInstance) {
	const [user1Id, user2Id] = (
		await Promise.all([
			app.inject({
				method: 'POST',
				url: `/${urlPrefix}/user`,
				payload: { firstName: 'Bob', lastName: 'Smith' },
			}),
			app.inject({
				method: 'POST',
				url: `/${urlPrefix}/user`,
				payload: { firstName: 'Bill', lastName: 'White' },
			}),
		])
	).map(response => response.body);

	const [task1Id, task2Id, task3Id] = (
		await Promise.all([
			app.inject({
				method: 'POST',
				url: `/${urlPrefix}/task`,
				payload: { title: 'Task 1', completed: false, assignedTo: user1Id },
			}),
			app.inject({
				method: 'POST',
				url: `/${urlPrefix}/task`,
				payload: { title: 'Task 2', completed: false, assignedTo: user1Id },
			}),
			app.inject({
				method: 'POST',
				url: `/${urlPrefix}/task`,
				payload: { title: 'Task 3', completed: false, assignedTo: user2Id },
			}),
		])
	).map(response => response.body);
	return { user1Id, user2Id, task1Id, task2Id };
}
