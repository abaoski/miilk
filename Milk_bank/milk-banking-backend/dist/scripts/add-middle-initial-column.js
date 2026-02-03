"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const promise_1 = require("mysql2/promise");
require("dotenv/config");
async function addMiddleInitialColumn() {
    const pool = (0, promise_1.createPool)({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
    });
    try {
        console.log('🔄 Checking for middleInitial column in user table...');
        try {
            await pool.query('ALTER TABLE user ADD COLUMN middleInitial VARCHAR(10) AFTER firstName');
            console.log('✅ Added middleInitial column to user table');
        }
        catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️ middleInitial column already exists');
            }
            else {
                throw e;
            }
        }
    }
    catch (error) {
        console.error('❌ Error adding middleInitial column:', error);
    }
    finally {
        await pool.end();
    }
}
addMiddleInitialColumn();
//# sourceMappingURL=add-middle-initial-column.js.map