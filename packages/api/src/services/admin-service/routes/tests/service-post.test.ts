import { buildApp } from '~/app.js';
import { it, expect } from 'vitest';
it('should have a ', {}, async () => {
	const app = await buildApp();
	const response = await app.inject({ method: 'GET', url: '/' });
});
