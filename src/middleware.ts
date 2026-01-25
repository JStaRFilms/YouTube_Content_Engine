import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/projects', '/new', '/settings'];

// Routes that should redirect to dashboard if already logged in
const authRoutes = ['/login', '/signup', '/sign-in', '/sign-up'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if route needs protection
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some(route =>
    pathname.startsWith(route)
  );

  // Optimistic session check using cookie existence
  // better-auth usually uses "better-auth.session_token" or similar
  // We check for the presence of the cookie to avoid Edge Runtime Prisma errors
  const sessionToken = request.cookies.get('better-auth.session_token') ||
    request.cookies.get('session_token');

  // Redirect unauthenticated users from protected routes
  // This is a "soft" check. Real validation happens in the Layout/Page.
  if (isProtectedRoute && !sessionToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users from auth routes to dashboard
  // DISABLED to prevent infinite loops when cookie exists but session is invalid
  // if (isAuthRoute && sessionToken) {
  //   return NextResponse.redirect(new URL('/dashboard', request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/projects/:path*',
    '/new/:path*',
    '/settings/:path*',
    '/login',
    '/signup'
  ],
};
