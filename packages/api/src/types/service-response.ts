export type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
export interface JsonObject {
	[key: string]: JsonValue;
}
export interface JsonArray extends Array<JsonValue> {}

export type Submission = {
	id: string;
	data: JsonObject;
	metadata?: JsonObject;
	createdAt: Date;
	updatedAt: Date;
};
export type NewSubmission = Omit<Submission, 'id'>;
export type SubmissionUpdate = Pick<Submission, 'id' | 'data' | 'updatedAt'>;

export type SubmissionResponse = {
	data: {
		id: string;
		createdAt: string;
		updatedAt: string;
		[key: string]: JsonValue;
	};
	metadata: JsonObject | undefined;
};
