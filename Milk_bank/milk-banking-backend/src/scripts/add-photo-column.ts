import { createPool } from 'mysql2/promise';
import 'dotenv/config';

async function addPhotoColumn() {
  const pool = createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
  });

  try {
    console.log('🔄 Checking for photo column in user table...');
    try {
      // Add photo column, default to 'default.png'
      await pool.query("ALTER TABLE user ADD COLUMN photo VARCHAR(255) DEFAULT 'default.png'");
      console.log('✅ Added photo column to user table');
    } catch (e: any) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️ photo column already exists');
      } else {
        throw e;
      }
    }
  } catch (error) {
    console.error('❌ Error adding photo column:', error);
  } finally {
    await pool.end();
  }
}

addPhotoColumn();
