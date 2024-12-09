import tsConfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'node',
		globals: true,
		deps: {
			inline: ['@fastify/autoload'],
		},
		// poolOptions: {
		// 	threads: {
		// 		maxThreads: 1,
		// 		singleThread: true,
		// 	},
		// },
		globalSetup: './src/test-config/global-setup.ts',
		setupFiles: ['./src/test-config/test-setup.ts'],
	},

	plugins: [tsConfigPaths()],
});
