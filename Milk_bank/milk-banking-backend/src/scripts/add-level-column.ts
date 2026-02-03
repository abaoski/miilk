import { createPool } from 'mysql2/promise';
import 'dotenv/config';

async function addLevelColumn() {
  const pool = createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  });

  try {
    console.log('🔄 Checking for level column in user table...');
    try {
      // Add level column, default to 1 (Guest)
      await pool.query("ALTER TABLE user ADD COLUMN level INT DEFAULT 1 COMMENT '1=Guest, 2=User, 3=Admin'");
      console.log('✅ Added level column to user table');
    } catch (e: any) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️ level column already exists');
      } else {
        throw e;
      }
    }
  } catch (error) {
    console.error('❌ Error adding level column:', error);
  } finally {
    await pool.end();
  }
}

addLevelColumn();
