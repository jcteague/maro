import axios from 'axios';

async function loadData() {
	const { data: user1Id } = await axios.post('http://localhost:3000/api/user', {
		firstName: 'John',
		lastName: 'Doe',
		email: 'abc@example.com',
	});
	console.log(user1Id);
	const { data: user2Id } = await axios.post('http://localhost:3000/api/user', {
		firstName: 'Jane',
		lastName: 'Doe',
		email: 'def@example.com',
	});
	console.log(user2Id);
	const { data: user3Id } = await axios.post('http://localhost:3000/api/user', {
		firstName: 'James',
		lastName: 'Smith',
		email: 'ghi@example.com',
	});
	console.log(user3Id);

	const { data: task1Id } = await axios.post('http://localhost:3000/api/task', {
		title: 'Task 1',
		completed: false,
		assignedUserId: user1Id,
	});
	console.log(task1Id);
	const { data: task2Id } = await axios.post('http://localhost:3000/api/task', {
		title: 'Task 2',
		completed: false,
		assignedUserId: user2Id,
	});
}

loadData();