import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import GitHub from 'next-auth/providers/github';
import Google from 'next-auth/providers/google';

const authSecret =
  process.env.AUTH_SECRET ??
  process.env.NEXTAUTH_SECRET ??
  (process.env.NODE_ENV === 'development' ? 'dev-only-auth-secret-change-this' : undefined);

const providers = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
  providers.push(
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  );
}

if (providers.length === 0) {
  providers.push(
    Credentials({
      name: 'Development Sign In',
      credentials: {
        email: { label: 'Email', type: 'email' },
      },
      authorize(credentials) {
        if (!credentials?.email || typeof credentials.email !== 'string') {
          return null;
        }

        return {
          id: credentials.email,
          email: credentials.email,
          name: 'Development User',
        };
      },
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret,
  trustHost: true,
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24 * 7,
  },
  providers,
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = 'recruiter';
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as 'admin' | 'recruiter' | 'tech') ?? 'recruiter';
      }
      return session;
    },
  },
});
