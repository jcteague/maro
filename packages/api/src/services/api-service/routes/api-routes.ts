import type { FastifyInstance, FastifyPluginAsync, FastifyPluginOptions } from 'fastify';
import type { ServiceWithResources } from '~/db/pg/index.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';
import pluralize from 'pluralize';
import {
	submissionDeleteSchema,
	submissionGetByIdSchema,
	submissionListSchema,
	submissionPostSchema,
	submissionPutSchema,
} from '../schema/api-schema.js';
import { submissionGetHandler } from '../handlers/submission-get-handler.js';
import { submissionPostHandler } from '../handlers/submission-post-handler.js';
import { submissionPutHandler } from '../handlers/submission-put-handler.js';
import { submissionListHandler } from '../handlers/submission-list-handler.js';
import { submissionDeleteHandler } from '../handlers/submission-delete-handler.js';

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
				{ schema: submissionGetByIdSchema(resource) },
				submissionGetHandler(service, resource),
			);
			app.get(
				`/${pluralizedResourceName}`,
				{ schema: submissionListSchema(resource) },
				submissionListHandler(service, resource),
			);
			app.post(
				`/${resourceName}`,
				{ schema: submissionPostSchema(resource) },
				submissionPostHandler(service, resource),
			);
			app.put(
				`/${resourceName}`,
				{ schema: submissionPutSchema(resource) },
				submissionPutHandler(service, resource),
			);
			app.delete(
				`/${resourceName}/:id`,
				{ schema: submissionDeleteSchema },
				submissionDeleteHandler(service, resource),
			);
		}
	};
