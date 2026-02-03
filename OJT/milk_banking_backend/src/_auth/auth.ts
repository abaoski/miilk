import { betterAuth } from 'better-auth';
import { createPool } from 'mysql2/promise';
import * as dotenv from 'dotenv';

dotenv.config();

const mysql = createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
});

export const auth = betterAuth({
  basePath: '/api/v1/auth',
  database: mysql,
  user: {
    modelName: 'setup_user',
    fields: {
      email: 'email',
      emailVerified: 'isEmailVerified',
      image: 'image',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      name: 'name',
      password: 'password',
      id: 'id',
    },
    additionalFields: {
      role: {
        type: 'string',
        required: false,
      },
      type: {
        type: 'number',
        required: false,
      },
      level: {
        type: 'number',
        required: false,
      },
      username: {
        type: 'string',
        required: false,
      },
      firstName: {
        type: 'string',
        required: false,
      },
      lastName: {
        type: 'string',
        required: false,
      },
    },
  },
  session: {
    modelName: 'session',
    fields: {
      userId: 'userId',
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
  account: {
    modelName: 'account',
    fields: {
      userId: 'userId',
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
  verification: {
    modelName: 'verification',
    fields: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt', // verification might not have updatedAt in default schema but our entity has it nullable
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: ['http://localhost:4200'],
});
