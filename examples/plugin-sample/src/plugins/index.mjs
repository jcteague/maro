import plugins from '@maro/api/plugin-registration';

const sampleServicePlugin = plugins.servicePlugin({
	pluginName: 'sample-plugin',
	appliesToService: 'demo service',
	initialize: async app => {
		console.log('*** sample service plugin', app.prefix);

		app.get('/test', () => 'hello world');
	},
});

export default plugins.registerPlugins(sampleServicePlugin);
