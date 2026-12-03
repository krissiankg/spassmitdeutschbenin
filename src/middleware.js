import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import { isAdminPath, isAdminPrincipal, isAdminSessionApi, isInscriptionPreviewPath, isMaintenanceMode } from '@/lib/maintenance';

async function staffSessionAllowed(request, pathname) {
  if (!isAdminSessionApi(pathname)) return false;
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  return isAdminPrincipal(token);
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (isMaintenanceMode()) {
    const allowed = isAdminPath(pathname) || isInscriptionPreviewPath(pathname) || await staffSessionAllowed(request, pathname);
    if (!allowed) {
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
