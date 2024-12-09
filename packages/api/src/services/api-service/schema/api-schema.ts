import type { Resource, ResourceColumn } from "~/db/pg/index.js";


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

export const resourceByIdParamSchema = {
	type: 'object',
	properties: {
		id: { type: 'string' },
	},
	required: ['id'],
};
export const resourceListParamsSchema = {};

export const resourceGetByIdSchema = (resource: Resource) => {
	return {
		params: resourceByIdParamSchema,
		response: {
			200: resourceResponseSchema(resource),
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};
export const resourcePostSchema = (resource: Resource) => {
	return {
		body: resourceBodySchema(resource),
		response: {
			201: { type: 'string' },
			'4xx': errorSchema,
			'5xx': errorSchema,
		},
	};
};

export const resourceBodySchema = (resource: Resource) => {
	return buildResourceSchema(resource);
};

const buildResourceSchema = (resource: Resource) => {
	const schema = {
		$id: `${resource.resourceName}`,
		type: 'object',
		properties: {
			...resourceColumnSchema(resource.columns),
		},
		additionalProperties: false,
		required: resource.columns.filter(column => column.required).map(column => column.name),
	};
	return schema;
};



export const resourceResponseSchema = (resource: Resource) => {
	return {
		type: 'object',
		properties: {
			data: {
				type: 'object',
				properties: {
					id: { type: 'string' },
					dateCreated: { type: 'string', format: 'date-time' },
					dateUpdated: { type: 'string', format: 'date-time' },
					...resourceColumnSchema(resource.columns),
				},
			},
			metadata: {
				type: 'array',
			},
		},
	};
};

const resourceColumnSchema = (columns: ResourceColumn[]) => {
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	return columns.reduce((acc: Record<string, any>, column) => {
		acc[column.name] = column.schema;
		return acc;
	}, {});
};
