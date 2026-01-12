import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "../constants/auth";

// Constants
const ONE_MONTH_MS =30 * 24 * 60 * 60 * 1000;

export const authOptions: AuthOptions = {
  // Custom pages for signIn and signOut
  pages: {
    signIn: "/login",
    signOut: "/login",
  },

  // Credentials-based authentication
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Check if credentials are provided
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        try {
          // Send credentials to internal API
          const res = await fetch(`${process.env.NEXTAUTH_URL}/api/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
          });

          const user = await res.json();
          console.log("user", user);
          // Handle invalid response
          if (!res.ok || !user?.success || !user?.token) {
            throw new Error(user?.message || "Invalid email or password");
          }
          // Store token in HTTP-only cookie for extra security
          (await cookies()).set(SESSION_COOKIE_NAME, user.token, {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            path: "/",
            expires: new Date(Date.now() + ONE_MONTH_MS),
          });

          // Return only required fields to NextAuth
          return {
            id: user.id,
            name: user?.BaseUser?.name,
            email: user?.BaseUser?.email,
            role: user?.Role?.name,
            userType: user?.Role?.name,
            token: user.token,
          };
        } catch (error) {
          console.error("Authorize error:", error);
          return null;
        }
      },
    }),
  ],

  // Use JWT to manage session instead of database
  session: {
    strategy: "jwt",
  },

  // JWT callback: merge user data into token
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token = { ...token, ...user };
      }
      return token;
    },

    // Session callback: expose token fields in session
    async session({ session, token }) {
      // If user is not authenticated, remove the cookie
      if (!token?.id) {
        await clearSessionCookie();
        return session;
      }

      if (token) {
        session.user = token;
      }
      return session;
    },
  },

  // Cleanup logic after signOut
  events: {
    async signOut() {
      await clearSessionCookie();
      console.log("Session cookie cleared on signOut");
    },
  },

  // Secret for signing tokens
  secret: process.env.AUTH_SECRET,
};

// Utility to clear the session cookie
async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE_NAME);
  (await cookies()).delete('next-auth.session-token');
}
