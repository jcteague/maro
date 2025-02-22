import axios from 'axios';
const data = JSON.stringify({
	name: 'demo service',
	urlPrefix: 'api',
});

const config = {
	method: 'post',
	url: 'http://localhost:3000/service',
	headers: {
		'Content-Type': 'application/json',
	},
	data: data,
};

axios
	.request(config)
	.then(response => {
		console.log(JSON.stringify(response.data));
	})
	.catch(error => {
		console.log(error);
	});