import type { ResourcePluginDefinition, ResourcePluginParams } from './plugin-registry.js';

export const resourcePlugin = (params: ResourcePluginParams): ResourcePluginDefinition => {
	return {
		type: 'Resource',
		...params,
	};
};
