"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const promise_1 = require("mysql2/promise");
require("dotenv/config");
async function addLevelColumn() {
    const pool = (0, promise_1.createPool)({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
    });
    try {
        console.log('🔄 Checking for level column in user table...');
        try {
            await pool.query("ALTER TABLE user ADD COLUMN level INT DEFAULT 1 COMMENT '1=Guest, 2=User, 3=Admin'");
            console.log('✅ Added level column to user table');
        }
        catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️ level column already exists');
            }
            else {
                throw e;
            }
        }
    }
    catch (error) {
        console.error('❌ Error adding level column:', error);
    }
    finally {
        await pool.end();
    }
}
addLevelColumn();
//# sourceMappingURL=add-level-column.js.map