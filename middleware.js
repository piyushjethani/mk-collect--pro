import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const adminToken = request.cookies.get('token')?.value;
  const customerToken =
    request.cookies.get('customer_token')?.value ||
    request.cookies.get('mc_customer_session')?.value;

  // Protect all /admin/dashboard/* routes
  if (pathname.startsWith('/admin/dashboard')) {
    if (!adminToken) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If already logged in as admin and accessing /admin/login, redirect to dashboard
  if (pathname === '/admin/login') {
    if (adminToken) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  // Protect booking / checkout and customer account routes
  if (pathname.startsWith('/checkout') || pathname.startsWith('/account')) {
    if (!customerToken) {
      const authUrl = new URL('/auth', request.url);
      authUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(authUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard/:path*', '/admin/login', '/checkout/:path*', '/account/:path*'],
};
