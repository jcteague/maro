import { defineFixture } from 'efate';
import type {
	ResourceProperties,
	ResourceProperty,
	NewResource,
	Resource,
	NewService,
	ResourceReference,
} from '~/db/pg/index.js';
import { Xid } from 'xid-ts';

export const NewServiceFixture = defineFixture<NewService>(t => {
	t.name.asString();
	t.urlPrefix?.asString();
});

const PropertyFixture = defineFixture<ResourceProperty>(t => {
	t.name.asString();
});

export const ResourceReferenceFixture = defineFixture<ResourceReference>(t => {
	t.referenceType.asString();
	t.routeName.asString();
	t.resource.asString();
	t.field.asString();
});
export const ResourcePropertyFixture = defineFixture<ResourceProperty>(t => {});
const ResourcePropertiesFixture = defineFixture<ResourceProperties>(t => {});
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
	t.id?.asString();
});

export const ResourceFixtureBuilder = (resource: Partial<NewResource>) => {
	const properties = ResourcePropertiesFixture.create({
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
	const fixture = NewResourceFixture.create({ ...resource, properties });
	return {
		withProperties(properties: ResourceProperties) {
			fixture.properties = properties;
			return this;
		},
		withReferences(references: Record<string, ResourceReference>) {
			fixture.references = references;
			return this;
		},
		build(): Resource {
			return fixture;
		},
	};
};
