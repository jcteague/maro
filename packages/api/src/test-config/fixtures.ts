import { defineFixture } from 'efate';
import type { NewService } from '~/db/pg/index.js';

export const NewServiceFixture = defineFixture<NewService>(t => {
	t.name.asString();
	t.urlPrefix?.asString();
});
