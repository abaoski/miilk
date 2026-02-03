import { createPool } from 'mysql2/promise';
import 'dotenv/config';

async function addMiddleInitialColumn() {
  const pool = createPool({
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
    } catch (e: any) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️ middleInitial column already exists');
      } else {
        throw e;
      }
    }
  } catch (error) {
    console.error('❌ Error adding middleInitial column:', error);
  } finally {
    await pool.end();
  }
}

addMiddleInitialColumn();
