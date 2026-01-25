import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './db';

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      // TODO: Integrate with email provider (Resend/SendGrid)
      console.log(`Reset password for ${user.email}: ${url}`);
    },
  },
  
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24,     // Update session every 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes
    },
  },
  
  // Callbacks for custom logic
  callbacks: {
    session: async ({ session, user }: { session: any; user: any }) => {
      // Attach subscription plan to session
      const subscription = await prisma.subscription.findUnique({
        where: { userId: user.id },
      });
      
      return {
        ...session,
        user: {
          ...session.user,
          plan: subscription?.plan ?? 'FREE',
        },
      };
    },
  },
});

// Export type for use in components
export type Session = typeof auth.$Infer.Session;
