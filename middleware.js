import { NextResponse } from 'next/server';
import { isAdminPath, isMaintenanceMode } from '@/lib/maintenance';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (isMaintenanceMode()) {
    if (!isAdminPath(pathname)) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: "Le site est en maintenance. Merci de réessayer plus tard." },
          { status: 503 }
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = '/maintenance';
      return NextResponse.rewrite(url);
    }
  } else if (pathname === '/maintenance') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  const response = NextResponse.next();

  const localeCookie = request.cookies.get('NEXT_LOCALE');
  if (!localeCookie) {
    response.cookies.set('NEXT_LOCALE', 'fr', {
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
      sameSite: 'lax'
    });
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|uploads|favicon.ico|icons|logo.png).*)'
  ]
};
