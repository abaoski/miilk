"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const promise_1 = require("mysql2/promise");
const uuid_1 = require("uuid");
require("dotenv/config");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
async function seedSetupTables() {
    const pool = (0, promise_1.createPool)({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
    });
    try {
        console.log('🔄 Creating setup tables...');
        await pool.query(`
      CREATE TABLE IF NOT EXISTS user_roles (
        id VARCHAR(36) PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        sequence INT NOT NULL DEFAULT 0,
        createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ user_roles table created');
        await pool.query(`
      CREATE TABLE IF NOT EXISTS user_forms (
        id VARCHAR(36) PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        route VARCHAR(255),
        sequence INT NOT NULL DEFAULT 0,
        createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ user_forms table created');
        await pool.query(`
      CREATE TABLE IF NOT EXISTS user_role_forms (
        roleId VARCHAR(36) NOT NULL,
        formId VARCHAR(36) NOT NULL,
        PRIMARY KEY (roleId, formId),
        FOREIGN KEY (roleId) REFERENCES user_roles(id) ON DELETE CASCADE,
        FOREIGN KEY (formId) REFERENCES user_forms(id) ON DELETE CASCADE
      )
    `);
        console.log('✅ user_role_forms table created');
        console.log('🌱 Seeding user roles...');
        const roles = [
            { code: user_role_enum_1.UserRole.ADMIN, name: 'System Administrator', description: 'Full access to all modules', sequence: 1 },
            { code: user_role_enum_1.UserRole.MILK_BANK_STAFF, name: 'Milk Bank Staff', description: 'Standard staff access', sequence: 2 },
            { code: user_role_enum_1.UserRole.LACTATION_CONSULTANT, name: 'Lactation Consultant', description: 'Access to donor/recipient management', sequence: 3 },
            { code: user_role_enum_1.UserRole.LAB_TECHNICIAN, name: 'Lab Technician', description: 'Access to milk testing and processing', sequence: 4 },
            { code: user_role_enum_1.UserRole.AUDITOR, name: 'Auditor', description: 'Read-only access for auditing', sequence: 5 },
            { code: user_role_enum_1.UserRole.DONOR_SELF_SERVICE, name: 'Donor Self Service', description: 'Limited access for donors', sequence: 6 },
        ];
        for (const role of roles) {
            const [existing] = await pool.query('SELECT id FROM user_roles WHERE code = ?', [role.code]);
            if (existing.length === 0) {
                await pool.query(`INSERT INTO user_roles (id, code, name, description, sequence) VALUES (?, ?, ?, ?, ?)`, [(0, uuid_1.v4)(), role.code, role.name, role.description, role.sequence]);
                console.log(`   + Added role: ${role.name}`);
            }
            else {
                console.log(`   * Role exists: ${role.name}`);
            }
        }
        console.log('🌱 Seeding user forms...');
        const forms = [
            { code: 'USER_MANAGEMENT', name: 'User Management', description: 'Manage system users', route: '/admin/users', sequence: 1 },
            { code: 'DONOR_MANAGEMENT', name: 'Donor Management', description: 'Manage milk donors', route: '/donors', sequence: 2 },
            { code: 'MILK_PROCESSING', name: 'Milk Processing', description: 'Pasteurization and testing', route: '/processing', sequence: 3 },
            { code: 'INVENTORY', name: 'Inventory Control', description: 'Manage milk inventory', route: '/inventory', sequence: 4 },
            { code: 'REPORTS', name: 'Reports & Analytics', description: 'System reports', route: '/reports', sequence: 5 },
        ];
        for (const form of forms) {
            const [existing] = await pool.query('SELECT id FROM user_forms WHERE code = ?', [form.code]);
            if (existing.length === 0) {
                await pool.query(`INSERT INTO user_forms (id, code, name, description, route, sequence) VALUES (?, ?, ?, ?, ?, ?)`, [(0, uuid_1.v4)(), form.code, form.name, form.description, form.route, form.sequence]);
                console.log(`   + Added form: ${form.name}`);
            }
            else {
                console.log(`   * Form exists: ${form.name}`);
            }
        }
        console.log('✨ Setup tables seeded successfully');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error seeding setup tables:', error);
        process.exit(1);
    }
}
seedSetupTables();
//# sourceMappingURL=setup-tables.seeder.js.map