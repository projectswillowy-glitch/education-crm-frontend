import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromToken, sessionCookie } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === '/images/login-spheres.png' || pathname === '/favicon.svg') {
    return NextResponse.next();
  }

  const session = await getSessionFromToken(request.cookies.get(sessionCookie)?.value);
  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if ((pathname.startsWith('/admin') || pathname.startsWith('/report')) &&
      session.user.role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-crm-pathname', pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login|$).*)'],
};
