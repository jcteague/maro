import type { FastifyInstance, FastifyPluginAsync, FastifyPluginOptions } from 'fastify';
import type { ServiceWithResources } from '~/db/pg/index.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';
import pluralize from 'pluralize';
import { resourceGetByIdSchema, resourcePostSchema } from '../schema/api-schema.js';
import { resourceGetHandler } from '../handlers/resource-get-handler.js';
import { resourcePostHandler } from '../handlers/resource-post-handler.js';

export const generateServiceRoutes =
	(service: ServiceWithResources) => async (app: FastifyInstance, opts: FastifyPluginOptions) => {
		console.log('validatior compiler', app.validatorCompiler?.toString());
		app.log.trace({ service }, 'generating service routes');
		for (const resource of service.resources) {
			const resourceName = resource.resourceName.toLocaleLowerCase();
			const pluralizedResourceName = pluralize(resourceName);
			console.log(`*** creating routes for resource: ${resourceName}`);
			app.get(
				`/${resourceName}/:id`,
				{ schema: resourceGetByIdSchema(resource) },
				resourceGetHandler(service, resource),
			);
			app.post(
				`/${resourceName}`,
				{ schema: resourcePostSchema(resource) },
				resourcePostHandler(service, resource),
			);
		}
	};
