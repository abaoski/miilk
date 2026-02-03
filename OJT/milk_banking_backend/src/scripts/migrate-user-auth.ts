import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { randomUUID } from 'crypto';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [],
  synchronize: false,
});

async function run() {
  await AppDataSource.initialize();
  console.log('Database connected');

  const email = 'christopherabao12@gmail.com';
  const users = await AppDataSource.query(
    `SELECT * FROM setup_user WHERE email = ?`,
    [email],
  );

  if (users.length === 0) {
    console.error('User not found!');
    process.exit(1);
  }

  const user = users[0];
  console.log('User found:', user.id);

  // Check account
  const accounts = await AppDataSource.query(
    `SELECT * FROM account WHERE userId = ? AND providerId = 'credential'`,
    [user.id],
  );

  if (accounts.length > 0) {
    const acc = accounts[0];
    console.log('Account found:', acc);
    if (acc.accountId !== email) {
      console.log(`Updating accountId from ${acc.accountId} to ${email}`);
      await AppDataSource.query(
        `UPDATE account SET accountId = ? WHERE id = ?`,
        [email, acc.id],
      );
      console.log('Account updated.');
    } else {
      console.log('Account matches email. All good.');
    }
  } else {
    console.log('Creating account...');
    const newId = randomUUID();
    const now = new Date();
    await AppDataSource.query(
      `INSERT INTO account (id, userId, accountId, providerId, password, createdAt, updatedAt) 
             VALUES (?, ?, ?, 'credential', ?, ?, ?)`,
      [newId, user.id, email, user.password, now, now],
    );
    console.log('Account created successfully');
  }

  await AppDataSource.destroy();
}

run().catch((err) => console.error(err));
