import { defineFixture } from 'efate';
import type {
	ResourceSchema,
	ResourceProperty,
	NewResource,
	Resource,
	NewService,
	ResourceReference,
	ServiceSettings,
	ContentSecurityPolicyOptions,
} from '~/db/pg/index.js';
import { Xid } from 'xid-ts';

export const ContentSecurityPolicyFixture = defineFixture<ContentSecurityPolicyOptions>(t => {});

export const ServiceSettingsFixture = defineFixture<ServiceSettings>(t => {
	t.contentSecurityPolicy?.fromFixture(ContentSecurityPolicyFixture);
});

export const NewServiceFixture = defineFixture<NewService>(t => {
	t.name.asString();
	t.urlPrefix?.asString();
	t.settings?.fromFixture(ServiceSettingsFixture);
});

const PropertyFixture = defineFixture<ResourceProperty>(t => {});

export const ResourceReferenceFixture = defineFixture<ResourceReference>(t => {
	t.referenceType.asString();
	t.routeName.asString();
	t.resource.asString();
	t.field.asString();
});
export const ResourcePropertyFixture = defineFixture<ResourceProperty>(t => {});
const ResourceSchemaFixture = defineFixture<ResourceSchema>(t => {});
const numberToName = (num: number) => {
	const names = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
	return names[num];
};
export const NewResourceFixture = defineFixture<NewResource>(t => {
	t.serviceId.as(() => new Xid().toString());
	t.resourceName.as((inc: number) => `resource_${numberToName(inc)}`);
	t.title.asString();
});
export const ResourceFixture = defineFixture<Resource>(t => {
	t.extends(NewResourceFixture);
	t.id?.as(() => new Xid().toString());
});

export const ResourceFixtureBuilder = (resource: Partial<NewResource>) => {
	const resourceSchema = ResourceSchemaFixture.create({
		properties: {
			field: { type: 'string' },
		},
		required: ['field'],
	});
	// const properties = ResourcePropertyFixture.create({
	// 	name: 'field',
	// 	schema: { type: 'string' },
	// 	required: true,
	// });
	const fixture = NewResourceFixture.create({ ...resource, resourceSchema });
	return {
		withSchema(schema: Partial<ResourceSchema>) {
			fixture.resourceSchema = schema;
			return this;
		},
		withReferences(references: Record<string, ResourceReference>) {
			fixture.references = references;
			return this;
		},
		build(): Resource {
			return fixture as Resource;
		},
	};
};
