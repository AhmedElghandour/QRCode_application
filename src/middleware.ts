import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Define public paths that shouldn't be protected
  // We exclude the root '/' because we want to protect the dashboard
  // We exclude '/api/auth' because we need to login
  const isPublicPath = 
    pathname.startsWith('/login') || 
    pathname.startsWith('/api/auth') || 
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico';
    
  // Important: /[shortCode] dynamic route must remain public for the redirect to work!
  // It's a bit tricky to match. Our shortcodes are 8 character hex strings (crypto.randomBytes(4).toString('hex'))
  // We can use a regex or just assume anything not explicitly protected is public,
  // but it's safer to explicitly list the protected routes:
  const isProtectedRoute = 
    pathname === '/' || 
    pathname.startsWith('/analytics') || 
    pathname.startsWith('/api/qrcodes');

  if (isProtectedRoute) {
    const token = request.cookies.get('auth_token')?.value;
    const expectedToken = process.env.SESSION_SECRET || 'default_secret';

    if (token !== expectedToken) {
      // Redirect to login if unauthorized
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Run middleware on all requests
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
