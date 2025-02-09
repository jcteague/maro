import type { ResourcePluginDefinition, ResourcePluginParams } from '~/types/plugins.js';

export default function resourcePlugin(params: ResourcePluginParams): ResourcePluginDefinition {
	return {
		type: 'Resource',
		...params,
	};
}
