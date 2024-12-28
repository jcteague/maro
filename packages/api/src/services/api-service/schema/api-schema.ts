import type { JsonSchema, Resource, ResourceProperty } from '~/db/pg/index.js';

const errorSchema = {
	type: 'object',
	properties: {
		statusCode: { type: 'number' },
		code: { type: 'string' },
		error: { type: 'string' },
		message: { type: 'string' },
	},
	required: ['statusCode'],
};

export const submissionByIdParamSchema = {
	type: 'object',
	properties: {
		id: { type: 'string' },
	},
	required: ['id'],
};
export const resourceListParamsSchema = {};

export const submissionGetByIdSchema = (resource: Resource) => {
	return {
		params: submissionByIdParamSchema,
		response: {
			200: submissionResponseSchema(resource),
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const submissionListSchema = (resource: Resource) => {
	return {
		response: {
			200: {
				type: 'array',
				items: submissionResponseSchema(resource),
			},
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const submissionPostSchema = (resource: Resource) => {
	console.log('*** post body schema', submissionBodySchema(resource));

	return {
		body: submissionBodySchema(resource),
		response: {
			201: { type: 'string' },
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const submissionPutSchema = (resource: Resource) => {
	const body = structuredClone(submissionBodySchema(resource));
	body.properties = body.properties || {};
	body.properties.id = { type: 'string' }; // = { ...body.properties, id: { type: 'string' } };
	body.required?.push('id');
	console.log('*** submission put body schema', body);

	return {
		body,
		response: {
			200: submissionResponseSchema(resource),
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const submissionDeleteSchema = {
	params: submissionByIdParamSchema,
	response: {
		204: { type: 'string' },
		'4xx': errorSchema,
		'5xx': errorSchema,
	},
};

export const submissionNestedListSchema = (resource: Resource) => {
	return {
		params: {
			type: 'object',
			properties: {
				parentId: { type: 'string' },
			},
			required: ['parentId'],
		},
		response: {
			200: {
				type: 'array',
				items: submissionResponseSchema(resource),
			},
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const submissionNestedResourceSchema = (resource: Resource) => {
	return {
		params: {
			type: 'object',
			properties: {
				parentId: { type: 'string' },
			},
			required: ['parentId'],
		},
		response: {
			200: {
				type: 'array',
				items: submissionResponseSchema(resource),
			},
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};

const submissionBodySchema = (resource: Resource) => {
	const schema = {
		$id: resource.resourceSchema.$id ?? `${resource.resourceName}`,
		type: 'object',
		...resource.resourceSchema,
	};
	return schema;
};

export const submissionResponseSchema = (resource: Resource) => {
	const dataSchema: JsonSchema = {
		type: 'object',
		...resource.resourceSchema,
	};
	dataSchema.properties = {
		...dataSchema.properties,
		id: { type: 'string' },
		dateCreated: { type: 'string', format: 'date-time' },
		dateUpdated: { type: 'string', format: 'date-time' },
	};

	return {
		type: 'object',
		properties: {
			data: dataSchema,
			metadata: {
				type: 'array',
			},
		},
	};
};
