import { createPool } from 'mysql2/promise';
import 'dotenv/config';

async function addCodeColumn() {
  const pool = createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  });

  try {
    console.log('🔄 Checking for code column in user table...');
    try {
      await pool.query('ALTER TABLE user ADD COLUMN code VARCHAR(50) UNIQUE AFTER id');
      console.log('✅ Added code column to user table');
    } catch (e: any) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️ code column already exists');
      } else {
        throw e;
      }
    }
  } catch (error) {
    console.error('❌ Error adding code column:', error);
  } finally {
    await pool.end();
  }
}

addCodeColumn();
