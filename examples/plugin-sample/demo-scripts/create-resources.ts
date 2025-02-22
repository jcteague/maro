import axios from 'axios';
import { serviceId } from './shared';
const userResource = {
	serviceId,
	title: 'User Resrouce',
	resourceName: 'User',
	name: 'User',
	resourceSchema: {
		properties: {
			firstName: { type: 'string' },
			lastName: { type: 'string' },
			email: { type: 'string', format: 'email', minLength: 6, maxLength: 127 },
		},
		required: ['firstName', 'lastName', 'email'],
	},
	references: {
		tasks: {
			resource: 'task',
			field: 'assignedTo',
			referenceType: 'has_many',
			routeName: 'tasks',
		},
	},
};

const taskResource = {
	serviceId,
	title: 'Task Resource',
	resourceName: 'Task',
	name: 'Task',
	resourceSchema: {
		properties: {
			title: { type: 'string' },
			completed: { type: 'boolean' },
			assignedUserId: { type: 'string' },
		},
		required: ['title'],
	},
	references: {
		assignedTo: {
			resource: 'user',
			field: 'id',
			referenceType: 'belongs_to',
			routeName: 'assignedUser',
		},
	},
};

async function main() {
	const userResoureResponse = await axios.post('http://localhost:3000/resource', userResource);
	console.log('user resource id', userResoureResponse.data);
	const taskResourceResponse = await axios.post('http://localhost:3000/resource', taskResource);
	console.log('task resource id', taskResourceResponse.data);
}
main();
