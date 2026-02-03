import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { createPool } from 'mysql2/promise';
import * as bcrypt from 'bcrypt';

// Create MySQL connection pool
const pool = createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  timezone: 'Z', // Important for consistent timezone handling
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const auth = betterAuth({
  // Database connection
  database: pool,
  
  // Base path for auth endpoints
  basePath: '/api/auth',
  baseURL: process.env.BASE_URL || 'http://localhost:3000',
  
  // Secret for signing tokens
  secret: process.env.BETTER_AUTH_SECRET,
  logger: {
      level: "debug",
  },
  
  // Trust host (set to true in production with proper domain)
  trustedOrigins: [process.env.FRONTEND_URL || 'http://localhost:3001', 'http://localhost:4200'],
  
  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to true in production
    minPasswordLength: 12,
    maxPasswordLength: 128,
    autoSignIn: true,
    password: {
        hash: async (password) => {
            return await bcrypt.hash(password, 12);
        },
        verify: async ({ password, hash }) => {
            return await bcrypt.compare(password, hash);
        }
    }
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  
  // Session configuration
  session: {
    expiresIn: 60 * 60 * 8, // 8 hours in seconds
    updateAge: 60 * 60, // Update session every hour
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes
    },
  },
  
  // User configuration with custom fields
  user: {
    additionalFields: {
      // Role field for RBAC
      role: {
        type: 'string',
        required: true,
        defaultValue: 'DonorSelfService',
        input: true, // Allow input during sign up
      },
      firstName: {
        type: 'string',
        required: false,
        input: true,
      },
      middleInitial: {
        type: 'string',
        required: false,
        input: true,
      },
      lastName: {
        type: 'string',
        required: false,
        input: true,
      },
      phone: {
        type: 'string',
        required: false,
        input: true,
      },
      isActive: {
        type: 'boolean',
        required: true,
        defaultValue: true,
      },
      // Fields for temporary password system
      mustChangePassword: {
        type: 'boolean',
        required: true,
        defaultValue: false,
      },
      passwordChangedAt: {
        type: 'date',
        required: false,
      },
      createdBy: {
        type: 'string',
        required: false,
      },
      lastPasswordChangeRequired: {
        type: 'date',
        required: false,
      },
      code: {
        type: 'string',
        required: false,
        input: true,
      }
    }
  },
  
  // Account configuration
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['email'],
    },
  },
  
  // Advanced configuration
  advanced: {
    useSecureCookies: process.env.NODE_ENV === 'production',
    crossSubDomainCookies: {
      enabled: false,
    },
  },
  databaseHooks: {
      user: {
        create: {
            before: async (user) => {
                return {
                    data: {
                        ...user,
                        id: user.id || require('uuid').v4()
                    }
                }
            }
        }
      }
  }
});
