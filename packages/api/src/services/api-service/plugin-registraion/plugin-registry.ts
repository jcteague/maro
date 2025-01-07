import type { FastifyBaseLogger, FastifyInstance, FastifyPluginOptions } from 'fastify';

export type PluginInitializationFn = (
	app: FastifyInstance,
	options: FastifyPluginOptions,
) => Promise<void>;

export type PluginType = 'Api' | 'Service' | 'Resource' | 'Route';

export interface PluginDefinition {
	type: PluginType;
	pluginName: string;
	options?: FastifyPluginOptions;
	initialize: PluginInitializationFn;
}

export type ServicePluginParams = {
	pluginName: string;
	appliesTo: string | string[];
	options: FastifyPluginOptions;
	initialize: (service: FastifyInstance) => Promise<void>;
};

export interface ServicePluginDefinition extends PluginDefinition {
	appliesTo: string | string[];
}

export class PluginRegistry {
	private plugins: Map<PluginType, PluginDefinition[]> = new Map();
	constructor(private logger: FastifyBaseLogger) {}
	addPlugins(plugins: PluginDefinition[]) {
		plugins.map((pluginDef: PluginDefinition) => {
			const type = pluginDef.type;
			if (this.plugins.has(type)) {
				this.plugins.get(type)?.push(pluginDef);
			} else {
				this.plugins.set(type, [pluginDef]);
			}
		});
	}
	async registerAPIPlugins(app: FastifyInstance) {
		const apiPlugins = this.plugins.get('Api') || [];
		this.logger.trace(apiPlugins, 'API plugins');
		for (const { initialize, options } of apiPlugins) {
			await app.register(initialize, options || {});
		}
	}
	async registerServicePlugins(app: FastifyInstance, serviceName: string) {
		const servicePlugins = (this.plugins.get('Service') as ServicePluginDefinition[]) || [];
		const applicablePlugins = servicePlugins.filter(def =>
			Array.isArray(def.appliesTo)
				? def.appliesTo.includes(serviceName)
				: def.appliesTo === serviceName,
		);
		for (const { initialize, options, pluginName } of applicablePlugins) {
			initialize[Symbol.for('fastify.display-name')] = pluginName;
			await app.register(initialize, options || {});
		}
	}
}
