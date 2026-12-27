import { getMongoClient } from "../config/db";
import { env } from "../config/env";

// Native ESM dynamic import wrapper so CommonJS tsc does not downlevel import() to require().
const esmImport = new Function("specifier", "return import(specifier)") as <T>(
  specifier: string
) => Promise<T>;

// Static hints so Vercel's nft tracer bundles better-auth and its dependencies into /var/task.
if (process.env.__NEVER_TRACE_RUNTIME__) {
  void import("better-auth");
  void import("better-auth/adapters/mongodb");
  void import("better-auth/node");
}

type BetterAuthInstance = {
  api: {
    getSession: (args: { headers: Headers }) => Promise<{
      user?: {
        id: string;
        email: string;
        name: string;
        role?: string;
        isVerified?: boolean;
      };
      session?: Record<string, unknown>;
    } | null>;
  };
};

let authPromise: Promise<BetterAuthInstance> | null = null;
let nodeHandlerPromise: Promise<(req: unknown, res: unknown) => Promise<void>> | null = null;

export async function getAuth(): Promise<BetterAuthInstance> {
  if (!authPromise) {
    authPromise = (async () => {
      const [{ betterAuth }, { mongodbAdapter }, client] = await Promise.all([
        esmImport<typeof import("better-auth")>("better-auth"),
        esmImport<typeof import("better-auth/adapters/mongodb")>(
          "better-auth/adapters/mongodb"
        ),
        getMongoClient(),
      ]);

      const db = client.db(env.DB_NAME);

      const instance = betterAuth({
        database: mongodbAdapter(db, { client }),
        secret: env.BETTER_AUTH_SECRET,
        baseURL: env.BETTER_AUTH_URL,
        trustedOrigins: env.ALLOWED_ORIGINS,
        emailAndPassword: {
          enabled: true,
          minPasswordLength: 6,
        },
        socialProviders:
          env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
            ? {
                google: {
                  clientId: env.GOOGLE_CLIENT_ID,
                  clientSecret: env.GOOGLE_CLIENT_SECRET,
                },
              }
            : undefined,
        user: {
          additionalFields: {
            role: {
              type: "string",
              required: false,
              defaultValue: "user",
              input: true,
            },
            phone: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            district: {
              type: "string",
              required: false,
              defaultValue: "Dhaka",
              input: true,
            },
            address: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            farmName: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            isVerified: {
              type: "boolean",
              required: false,
              defaultValue: false,
              input: false,
            },
          },
        },
        databaseHooks: {
          user: {
            create: {
              before: async (user) => {
                // Only 'user' or 'operator' may be chosen at signup — never 'admin'.
                const requestedRole = (user as { role?: string }).role;
                const safeRole = requestedRole === "operator" ? "operator" : "user";
                return {
                  data: {
                    ...user,
                    role: safeRole,
                    isVerified: false,
                  },
                };
              },
            },
          },
        },
        advanced: {
          defaultCookieAttributes: {
            sameSite: env.NODE_ENV === "production" ? "none" : "lax",
            secure: env.NODE_ENV === "production",
          },
        },
      });

      return instance as unknown as BetterAuthInstance;
    })();
  }

  return authPromise;
}

export async function getAuthNodeHandler() {
  if (!nodeHandlerPromise) {
    nodeHandlerPromise = (async () => {
      const [{ toNodeHandler }, auth] = await Promise.all([
        esmImport<typeof import("better-auth/node")>("better-auth/node"),
        getAuth(),
      ]);
      return toNodeHandler(auth as never) as (req: unknown, res: unknown) => Promise<void>;
    })();
  }

  return nodeHandlerPromise;
}
