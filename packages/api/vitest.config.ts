import tsConfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'node',
		globals: true,
		deps: {
			inline: ['@fastify/autoload'],
		},
		globalSetup: './src/test-config/global-setup.ts',
		setupFiles: ['./src/test-config/test-setup.ts'],
	},

	plugins: [tsConfigPaths()],
});
