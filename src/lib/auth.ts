import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { isAdminEmail } from "@/lib/admin-emails";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "https://tootaverse.alotfy.site",
  trustedOrigins: [
    "https://tootaverse.alotfy.site",
    "https://totoa-art.alotfy.site",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://tootaverse.alotfy.site",
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  plugins: [
    twoFactor({
      issuer: "Tootaverse",
      skipVerificationOnEnable: false,
      otpOptions: {
        sendOTP: async () => {
          throw new Error("OTP email provider is not configured. Use authenticator app (TOTP).");
        },
      },
    }),
  ],
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!isAdminEmail(user.email)) {
            throw new Error("Only configured admin accounts can access this dashboard.");
          }
          return { data: user };
        },
      },
    },
  },
});
