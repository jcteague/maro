import type { ResourcePluginDefinition, ResourcePluginParams } from "~/types/plugins.js";


export const resourcePlugin = (params: ResourcePluginParams): ResourcePluginDefinition => {
	return {
		type: 'Resource',
		...params,
	};
};
