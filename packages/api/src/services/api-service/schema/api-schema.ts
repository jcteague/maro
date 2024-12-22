import type { Resource, ResourceColumn } from '~/db/pg/index.js';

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
	const bodySchema = submissionBodySchema(resource);
	bodySchema.properties.id = { type: 'string' };

	return {
		body: bodySchema,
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

export const submissionBodySchema = (resource: Resource) => {
	return buildSubmissionSchema(resource);
};

const buildSubmissionSchema = (resource: Resource) => {
	const schema = {
		$id: `${resource.resourceName}`,
		type: 'object',
		properties: {
			...submissionColumnSchema(resource.columns),
		},
		additionalProperties: false,
		required: resource.columns.filter(column => column.required).map(column => column.name),
	};
	return schema;
};

export const submissionResponseSchema = (resource: Resource) => {
	return {
		type: 'object',
		properties: {
			data: {
				type: 'object',
				properties: {
					id: { type: 'string' },
					dateCreated: { type: 'string', format: 'date-time' },
					dateUpdated: { type: 'string', format: 'date-time' },
					...submissionColumnSchema(resource.columns),
				},
			},
			metadata: {
				type: 'array',
			},
		},
	};
};

const submissionColumnSchema = (columns: ResourceColumn[]) => {
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	return columns.reduce((acc: Record<string, any>, column) => {
		acc[column.name] = column.schema;
		return acc;
	}, {});
};
