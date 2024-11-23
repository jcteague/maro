import { buildApp } from '~/app.js';
describe('Service Post', () => {
	beforeAll(() => {
		console.log('test -- before all');
	});
	beforeEach(() => {
		console.log('test -- before each');
	});
	it('Fails with no body', {}, async () => {
		console.log(global);

		const app = await buildApp();
		const response = await app.inject({ method: 'POST', url: '/service' });
		console.log(response.body);

		expect(response.statusCode).toBe(500);
	});
});
