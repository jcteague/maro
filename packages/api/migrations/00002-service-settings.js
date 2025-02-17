export default {
	async up(sql) {
		await sql`
            ALTER TABLE services
            ADD COLUMN service_settings JSONB
        `;
	},
	async down(sql) {
		await sql`
            ALTER TABLE services
            DROP COLUMN service_settings
        `;
	},
};
