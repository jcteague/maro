import { defineFixture } from 'efate';
import type {
	ColumnSchema,
	NewResource,
	Resource,
	NewService,
	ResourceColumn,
	ColumnReference,
} from '~/db/pg/index.js';
import { Xid } from 'xid-ts';

export const NewServiceFixture = defineFixture<NewService>(t => {
	t.name.asString();
	t.urlPrefix?.asString();
});

const ColumnFixture = defineFixture<ColumnSchema>(t => {
	t.title?.asString();
	t.type.asString;
	t.required?.asBoolean();
});

const ColumnReferenceFixture = defineFixture<ColumnReference>(t => {
	t.referenceType.asString();
	t.routeName.asString();
	t.resource.asString();
	t.field.asString();
});
const ResourceColumnFixture = defineFixture<ResourceColumn>(t => {
	t.name.asString();
	t.required?.asBoolean();
});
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
	const columns = ResourceColumnFixture.create({
		name: 'field',
		schema: { type: 'string' },
		required: true,
	});
	const fixture = NewResourceFixture.create({ ...resource, columns: [columns] });

	return {
		withColumns(columns: Partial<ResourceColumn>[]) {
			const columnFixtures = columns.map(column => ResourceColumnFixture.create(column));
			fixture.columns = columnFixtures;
			return this;
		},
		build(): Resource {
			return fixture;
		},
	};
};
