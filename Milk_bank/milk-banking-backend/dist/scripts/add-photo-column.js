"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const promise_1 = require("mysql2/promise");
require("dotenv/config");
async function addPhotoColumn() {
    const pool = (0, promise_1.createPool)({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
    });
    try {
        console.log('🔄 Checking for photo column in user table...');
        try {
            await pool.query("ALTER TABLE user ADD COLUMN photo VARCHAR(255) DEFAULT 'default.png'");
            console.log('✅ Added photo column to user table');
        }
        catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️ photo column already exists');
            }
            else {
                throw e;
            }
        }
    }
    catch (error) {
        console.error('❌ Error adding photo column:', error);
    }
    finally {
        await pool.end();
    }
}
addPhotoColumn();
//# sourceMappingURL=add-photo-column.js.map