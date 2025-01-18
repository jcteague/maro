import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import type { Resource, ServiceWithResources } from '~/db/pg/index.js';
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
import { nestedSubmissionResourceHandler } from '../handlers/nested-submission-get-handler.js';
import { nestedSubmissionListHandler } from '../handlers/nested-submission-list-handler.js';
import { RouteMethods } from '../plugin-registraion/plugin-registry.js';

export const generateServiceRoutes =
	(service: ServiceWithResources) => async (app: FastifyInstance, opts: FastifyPluginOptions) => {
		console.log('validatior compiler', app.validatorCompiler?.toString());
		app.log.trace({ service }, 'generating service routes');
		const pluginRegistry = app.pluginRegistry;
		for (const resource of service.resources) {
			const resourceName = resource.resourceName.toLocaleLowerCase();
			const pluralizedResourceName = pluralize(resourceName);
			pluginRegistry.registerResourcePlugins(app, service.name, resource.resourceName);

			app.register(async (routeInstance, opts) => {
				const route = `/${resourceName}/:id`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resource.resourceName,
					'GET',
					route,
				);
				routeInstance.get(
					route,
					{ schema: submissionGetByIdSchema(resource) },
					submissionGetHandler(service, resource),
				);
			});
			app.register(async (routeInstance, opts) => {
				const route = `/${pluralizedResourceName}`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resource.resourceName,
					'GET',
					route,
				);
				routeInstance.get(
					route,
					{ schema: submissionListSchema(resource) },
					submissionListHandler(service, resource),
				);
			});
			app.register(async (routeInstance, opts) => {
				const route = `/${resourceName}`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resource.resourceName,
					'POST',
					route,
				);
				routeInstance.post(
					route,
					{ schema: submissionPostSchema(resource) },
					submissionPostHandler(service, resource),
				);
			});

			app.register(async (routeInstance, opts) => {
				const route = `/${resourceName}`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resource.resourceName,
					'PUT',
					route,
				);
				routeInstance.put(
					route,
					{ schema: submissionPutSchema(resource) },
					submissionPutHandler(service, resource),
				);
			});

			app.register(async (routeInstance, opts) => {
				const route = `/${resourceName}/:id`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resource.resourceName,
					'DELETE',
					route,
				);
				routeInstance.delete(
					route,
					{ schema: submissionDeleteSchema },
					submissionDeleteHandler(service, resource),
				);
			});

			addNestedResourceRoutes(app, service, resource);
		}
	};

function addNestedResourceRoutes(
	app: FastifyInstance,
	service: ServiceWithResources,
	parentResource: Resource,
) {
	if (!parentResource.references) {
		return;
	}
	const pluginRegistry = app.pluginRegistry;

	for (const prop in parentResource.references) {
		const reference = parentResource.references[prop];
		const {
			referenceType,
			routeName,
			resource: referencedResource,
			field,
		} = parentResource.references[prop];

		const resourceName = parentResource.resourceName.toLocaleLowerCase();

		const nestedResource = service.resources.find(r => r.resourceName === referencedResource);
		if (!nestedResource) {
			app.log.error({ referencedResource }, 'no resource for reference');
			continue;
		}

		if (referenceType === 'has_many') {
			app.register(async (routeInstance, opts) => {
				const route = `/${resourceName}/:parentId/${routeName}`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resourceName,
					'GET',
					route,
				);
				routeInstance.get(
					route,
					{ schema: submissionNestedListSchema(nestedResource) },
					nestedSubmissionListHandler(service, nestedResource, reference),
				);
			});
		} else if (referenceType === 'has_one' || referenceType === 'belongs_to') {
			app.register(async (routeInstance, opts) => {
				const route = `/${resourceName}/:parentId/${routeName}`;
				pluginRegistry.registerRoutePlugins(
					routeInstance,
					service.name,
					resourceName,
					'GET',
					route,
				);
				routeInstance.get(
					route,
					{ schema: submissionNestedResourceSchema(nestedResource) },
					nestedSubmissionResourceHandler(service, nestedResource, reference),
				);
			});
		}
	}
}
