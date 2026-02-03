import 'dotenv/config';
export declare const auth: import("better-auth", { with: { "resolution-mode": "import" } }).Auth<{
    database: import("mysql2/promise").Pool;
    basePath: string;
    baseURL: string;
    secret: string | undefined;
    logger: {
        level: "debug";
    };
    trustedOrigins: string[];
    emailAndPassword: {
        enabled: true;
        requireEmailVerification: false;
        minPasswordLength: number;
        maxPasswordLength: number;
        autoSignIn: true;
        password: {
            hash: (password: string) => Promise<string>;
            verify: ({ password, hash }: {
                hash: string;
                password: string;
            }) => Promise<boolean>;
        };
    };
    socialProviders: {
        google: {
            clientId: string;
            clientSecret: string;
        };
    };
    session: {
        expiresIn: number;
        updateAge: number;
        cookieCache: {
            enabled: true;
            maxAge: number;
        };
    };
    user: {
        additionalFields: {
            role: {
                type: "string";
                required: true;
                defaultValue: string;
                input: true;
            };
            firstName: {
                type: "string";
                required: false;
                input: true;
            };
            middleInitial: {
                type: "string";
                required: false;
                input: true;
            };
            lastName: {
                type: "string";
                required: false;
                input: true;
            };
            phone: {
                type: "string";
                required: false;
                input: true;
            };
            isActive: {
                type: "boolean";
                required: true;
                defaultValue: true;
            };
            mustChangePassword: {
                type: "boolean";
                required: true;
                defaultValue: false;
            };
            passwordChangedAt: {
                type: "date";
                required: false;
            };
            createdBy: {
                type: "string";
                required: false;
            };
            lastPasswordChangeRequired: {
                type: "date";
                required: false;
            };
            code: {
                type: "string";
                required: false;
                input: true;
            };
        };
    };
    account: {
        accountLinking: {
            enabled: true;
            trustedProviders: "email"[];
        };
    };
    advanced: {
        useSecureCookies: boolean;
        crossSubDomainCookies: {
            enabled: false;
        };
    };
    databaseHooks: {
        user: {
            create: {
                before: (user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined;
                } & Record<string, unknown>) => Promise<{
                    data: {
                        id: any;
                        createdAt: Date;
                        updatedAt: Date;
                        email: string;
                        emailVerified: boolean;
                        name: string;
                        image?: string | null | undefined;
                    };
                }>;
            };
        };
    };
}>;
