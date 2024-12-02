import type { Resource } from '~/db/pg/index.js';
import pluralize from 'pluralize';

export const resourceSubmissionTableName = (resource: Resource) => {
	const resourceName = pluralize.singular(resource.resourceName.toLowerCase());
	return `${resourceName}_submissions`;
};
