import type { FastifyInstance, FastifyPluginAsync, FastifyPluginOptions } from 'fastify';
import type {
	Resource,
	ColumnReference,
	ServiceWithResources,
	ResourceColumn,
	ResourceColumnWithReferences,
} from '~/db/pg/index.js';
import ApiRepository from '~/db/pg/repositories/api-repository.js';
import pluralize from 'pluralize';
import {
	submissionDeleteSchema,
	submissionGetByIdSchema,
	submissionListSchema,
	submissionNestedListSchema,
	submissionNestedResourceSchema,
	submissionPostSchema,
	submissionPutSchema,
} from '../schema/api-schema.js';
import { submissionGetHandler } from '../handlers/submission-get-handler.js';
import { submissionPostHandler } from '../handlers/submission-post-handler.js';
import { submissionPutHandler } from '../handlers/submission-put-handler.js';
import { submissionListHandler } from '../handlers/submission-list-handler.js';
import { submissionDeleteHandler } from '../handlers/submission-delete-handler.js';
import { Column } from 'postgres';
import { nestedSubmissionResourceHandler } from '../handlers/nested-submission-get-handler.js';
import { nestedSubmissionListHandler } from '../handlers/nested-submission-list-handler.js';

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
			addNestedResourceRoutes(app, service, resource);
		}
	};

function addNestedResourceRoutes(
	app: FastifyInstance,
	service: ServiceWithResources,
	parentResource: Resource,
) {
	const nestedResources = parentResource.columns.filter(columnHasReference);
	for (const nestedColumn of nestedResources) {
		const {
			referenceType,
			routeName,
			resource: referencedResource,
			field,
		} = nestedColumn.references;
		const resourceName = parentResource.resourceName.toLocaleLowerCase();
		const pluralizedResourceName = pluralize(resourceName);
		const referencedResourceName = referencedResource.toLocaleLowerCase();

		const nestedResource = service.resources.find(r => r.resourceName === referencedResource);
		if (!nestedResource) {
			app.log.error({ referencedResource }, 'no resource for reference');
			continue;
		}

		if (referenceType === 'has_many') {
			app.get(
				`/${resourceName}/:parentId/${routeName}`,
				{ schema: submissionNestedListSchema(nestedResource) },
				nestedSubmissionListHandler(service, nestedResource, nestedColumn),
			);
		} else if (referenceType === 'has_one' || referenceType === 'belongs_to') {
			app.get(
				`/${resourceName}/:parentId/${routeName}`,
				{ schema: submissionNestedResourceSchema(nestedResource) },
				nestedSubmissionResourceHandler(service, nestedResource, nestedColumn),
			);
		}
	}
}

const columnHasReference = (column: ResourceColumn): column is ResourceColumnWithReferences =>
	typeof column.references !== 'undefined';
