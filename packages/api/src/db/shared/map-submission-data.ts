import type { Submission, SubmissionResponse } from '~/types/service-response.js';

export const mapSubmissionData = (submissionData: Submission[]): SubmissionResponse[] => {
	return submissionData.map(row => ({
		data: {
			id: row.id,
			...(row.data as object),
			createdAt: row.createdAt.toISOString(),
			updatedAt: row.updatedAt.toISOString(),
		},
		metadata: row.metadata,
	}));
};
