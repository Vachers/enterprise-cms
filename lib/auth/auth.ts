import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import TwitterProvider from "next-auth/providers/twitter";
import ResendProvider from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import { users, accounts, sessions, verificationTokens } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
    verifyRequest: "/login?verify=1",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    TwitterProvider({
      clientId: process.env.TWITTER_CLIENT_ID!,
      clientSecret: process.env.TWITTER_CLIENT_SECRET!,
      version: "2.0",
    }),
    ResendProvider({
      apiKey: process.env.RESEND_API_KEY!,
      from: process.env.RESEND_FROM_EMAIL ?? "noreply@cms.example.com",
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role ?? "subscriber";
        token.onboardingCompleted = (user as any).onboardingCompleted ?? false;
        token.username = (user as any).username;
        token.isBlocked = (user as any).isBlocked ?? false;
      }

      // Refresh role from DB on each JWT refresh (token.id set on first sign in)
      if (token.id && !user) {
        const dbUser = await db
          .select({
            role: users.role,
            onboardingCompleted: users.onboardingCompleted,
            username: users.username,
            isBlocked: users.isBlocked,
          })
          .from(users)
          .where(eq(users.id, token.id as string))
          .limit(1);

        if (dbUser[0]) {
          token.role = dbUser[0].role;
          token.onboardingCompleted = dbUser[0].onboardingCompleted;
          token.username = dbUser[0].username;
          token.isBlocked = dbUser[0].isBlocked;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        (session.user as any).role = token.role;
        (session.user as any).onboardingCompleted = token.onboardingCompleted;
        (session.user as any).username = token.username;
        (session.user as any).isBlocked = token.isBlocked;
      }
      return session;
    },
    async signIn({ user }) {
      // Block blocked users
      if ((user as any).isBlocked) {
        return false;
      }
      return true;
    },
  },
  events: {
    async createUser({ user }) {
      // Set default role for new users
      if (user.id) {
        await db
          .update(users)
          .set({ role: "subscriber", onboardingCompleted: false })
          .where(eq(users.id, user.id));
      }
    },
  },
});
