"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
require("dotenv/config");
const better_auth_1 = require("better-auth");
const promise_1 = require("mysql2/promise");
const bcrypt = __importStar(require("bcrypt"));
const pool = (0, promise_1.createPool)({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    timezone: 'Z',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});
exports.auth = (0, better_auth_1.betterAuth)({
    database: pool,
    basePath: '/api/auth',
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    secret: process.env.BETTER_AUTH_SECRET,
    logger: {
        level: "debug",
    },
    trustedOrigins: [process.env.FRONTEND_URL || 'http://localhost:3001', 'http://localhost:4200'],
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: false,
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
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
    },
    session: {
        expiresIn: 60 * 60 * 8,
        updateAge: 60 * 60,
        cookieCache: {
            enabled: true,
            maxAge: 60 * 5,
        },
    },
    user: {
        additionalFields: {
            role: {
                type: 'string',
                required: true,
                defaultValue: 'DonorSelfService',
                input: true,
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
    account: {
        accountLinking: {
            enabled: true,
            trustedProviders: ['email'],
        },
    },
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
                    };
                }
            }
        }
    }
});
//# sourceMappingURL=auth.js.map