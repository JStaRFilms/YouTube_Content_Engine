## Issue #3: Authentication Setup

**Title:** [Auth] Implement Better Auth with OAuth and Email/Password

**Labels:** `MUS`, `auth`, `FR-100`, `priority-critical`

**Depends On:** Issue #1 (Scaffolding), Issue #2 (Database Schema)

**Estimated Effort:** M (3-4 hours)

---

### User Story

As a user, I want to sign up and login with Google OAuth or email/password, so my projects are private and I can access them across devices.

### Acceptance Criteria
- [x] Google OAuth login works (redirects to Google, returns with session)
- [x] Email/password signup works with email verification
- [x] Email/password login works for verified users
- [x] Session persists across page refreshes (cookies)
- [x] Logout clears session and redirects to home
- [x] Protected routes redirect unauthenticated users to `/login`
- [x] Auth state accessible via React hook (`useSession`)
- [x] User record created in database on first login

---

### Technical Specification

#### Better Auth Configuration

```typescript
// src/lib/auth.ts

import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './db';

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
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
    session: async ({ session, user }) => {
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
```

#### Auth API Route Handler

```typescript
// src/app/api/auth/[...all]/route.ts

import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

export const { GET, POST } = toNextJsHandler(auth);
```

#### Auth Client (Client-Side)

```typescript
// src/lib/auth-client.ts

import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
});

export const { 
  signIn, 
  signUp, 
  signOut, 
  useSession,
  getSession,
} = authClient;
```

#### Middleware for Protected Routes

```typescript
// src/middleware.ts

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/projects', '/new', '/settings'];

// Routes that should redirect to dashboard if already logged in
const authRoutes = ['/login', '/signup'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if route needs protection
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  // Get session from cookie
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  
  // Redirect unauthenticated users from protected routes
  if (isProtectedRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // Redirect authenticated users from auth routes to dashboard
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/projects/:path*',
    '/new/:path*',
    '/settings/:path*',
    '/login',
    '/signup',
  ],
};
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/lib/auth.ts` | Server | Better Auth configuration |
| `src/lib/auth-client.ts` | Client | Auth client for React |
| `src/app/api/auth/[...all]/route.ts` | Server | Auth API catch-all route |
| `src/middleware.ts` | Server | Route protection middleware |
| `src/app/(auth)/login/page.tsx` | Client | Login page with form |
| `src/app/(auth)/signup/page.tsx` | Client | Signup page with form |
| `src/app/(auth)/layout.tsx` | Server | Auth pages layout (centered) |
| `src/components/features/auth/LoginForm.tsx` | Client | Login form component |
| `src/components/features/auth/SignupForm.tsx` | Client | Signup form component |
| `src/components/features/auth/OAuthButtons.tsx` | Client | Google OAuth button |
| `src/components/features/auth/UserMenu.tsx` | Client | Avatar + dropdown for logout |

#### Login Page

```tsx
// src/app/(auth)/login/page.tsx

import { LoginForm } from '@/components/features/auth/LoginForm';
import { OAuthButtons } from '@/components/features/auth/OAuthButtons';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md space-y-6 p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Welcome Back</h1>
          <p className="text-muted-foreground">
            Sign in to continue to YouTube Content Engine
          </p>
        </div>
        
        <OAuthButtons />
        
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with email
            </span>
          </div>
        </div>
        
        <LoginForm />
        
        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <a href="/signup" className="text-primary hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
```

#### Login Form Component

```tsx
// src/components/features/auth/LoginForm.tsx

'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { z } from 'zod';

const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard';
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate input
      const validated = LoginSchema.parse({ email, password });
      
      // Attempt sign in
      const { error: signInError } = await signIn.email({
        email: validated.email,
        password: validated.password,
        callbackURL: callbackUrl,
      });

      if (signInError) {
        setError(signInError.message ?? 'Login failed');
        return;
      }

      // Redirect on success
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign In'}
      </Button>
    </form>
  );
}
```

#### OAuth Buttons Component

```tsx
// src/components/features/auth/OAuthButtons.tsx

'use client';

import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

export function OAuthButtons() {
  async function handleGoogleSignIn() {
    await signIn.social({
      provider: 'google',
      callbackURL: '/dashboard',
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleGoogleSignIn}
    >
      <Icons.google className="mr-2 h-4 w-4" />
      Continue with Google
    </Button>
  );
}
```

---

### Implementation Pseudocode

```
1. INSTALL: pnpm install better-auth

2. CREATE src/lib/auth.ts
   - Configure Better Auth with Prisma adapter
   - Enable email/password with verification
   - Add Google OAuth provider
   - Add session callback to include plan

3. CREATE src/lib/auth-client.ts
   - Create client-side auth helpers

4. CREATE src/app/api/auth/[...all]/route.ts
   - Export GET and POST handlers

5. CREATE src/middleware.ts
   - Define protected routes (/dashboard, /projects, etc.)
   - Redirect unauthenticated users to /login
   - Redirect authenticated users from /login to /dashboard

6. CREATE auth pages:
   - src/app/(auth)/layout.tsx - Centered layout
   - src/app/(auth)/login/page.tsx - Login UI
   - src/app/(auth)/signup/page.tsx - Signup UI

7. CREATE components:
   - LoginForm.tsx - Email/password form
   - SignupForm.tsx - Registration form
   - OAuthButtons.tsx - Google button

8. SET UP Google OAuth:
   - Go to Google Cloud Console
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: {APP_URL}/api/auth/callback/google
   - Copy Client ID and Secret to .env

9. TEST:
   - Visit /login, should see login form
   - Click Google, should redirect to Google
   - After Google auth, should land on /dashboard
   - Visit /dashboard without auth, should redirect to /login
```

---

### Environment Variables Required

```env
# .env.local

# Better Auth
BETTER_AUTH_SECRET="your-32-character-secret-here"  # Generate: openssl rand -hex 32

# Google OAuth
GOOGLE_CLIENT_ID="123456789.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxxxx"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

### UI/UX Notes

- Login page should have a clean, centered layout
- Error messages appear in a red banner above the form
- Loading state disables button and shows "Signing in..."
- After successful login, redirect to callbackUrl or /dashboard
- Google OAuth button should be prominent (top of form)
- Include "Don't have an account? Sign up" link

---

### Testing Checklist

- [x] `npx tsc --noEmit` passes
- [x] Visit `/login` - see login form with Google button
- [x] Click Google button - redirects to Google OAuth
- [x] Complete Google auth - redirects to `/dashboard`
- [x] Check database - User record created
- [x] Refresh page - session persists (still logged in)
- [x] Visit `/dashboard` - loads without redirect
- [x] Click logout - redirects to home, session cleared
- [x] Visit `/dashboard` again - redirects to `/login`
- [x] Sign up with email - verify email flow works
- [x] Login with email/password - works after verification
