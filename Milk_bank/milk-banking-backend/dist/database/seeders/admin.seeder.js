"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../../lib/auth");
require("dotenv/config");
async function seedAdmin() {
    try {
        console.log('Attempting to seed admin...');
        try {
            await auth_1.auth.api.signUpEmail({
                body: {
                    email: 'admin@milkbank.com',
                    password: 'Admin@InitialPassword123',
                    name: 'System Administrator',
                    firstName: 'System',
                    lastName: 'Administrator',
                    isActive: true
                },
                asResponse: false
            });
            console.log('✅ Initial admin created successfully!');
            console.log('📧 Email: admin@milkbank.com');
            console.log('🔑 Password: Admin@InitialPassword123');
            console.log('⚠️  IMPORTANT: Change this password immediately after first login!');
        }
        catch (e) {
            if (e.body?.message === "User already exists" || e.message?.includes("already exists")) {
                console.log('❌ Admin already exists');
            }
            else {
                console.error('❌ Error creating admin:', e);
            }
        }
    }
    catch (error) {
        console.error('❌ Unexpected error seeding admin:', error);
    }
    process.exit(0);
}
seedAdmin();
//# sourceMappingURL=admin.seeder.js.map