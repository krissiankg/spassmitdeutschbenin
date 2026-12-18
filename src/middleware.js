import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import { isAdminPath, isAdminPrincipal, isAdminSessionApi, isInscriptionPreviewPath, isMaintenanceMode } from '@/lib/maintenance';
import { isSiteHost, isSitePath, isSiteRootPath } from '@/lib/site-host';

const PLATFORM_PREFIXES = ['/inscription', '/consultation', '/connexion', '/login', '/admin', '/lms', '/forgot-password', '/reset-password', '/legal', '/privacy', '/maintenance'];

/**
 * Domaine principal (www) : toute l'application y tourne. Les pages de la
 * plateforme suivent le traitement normal (null) ; toute autre adresse est
 * servie par le site vitrine (anciennes adresses WordPress comprises).
 */
function handleSiteHost(request) {
  const { pathname } = request.nextUrl;
  // Les API suivent le traitement normal (dont le contrôle de maintenance).
  if (pathname.startsWith('/api/')) {
    return null;
  }
  if (pathname.startsWith('/site-images/') || /\.[a-z0-9]+$/i.test(pathname)) {
    return NextResponse.next();
  }
  if (pathname === '/site' || pathname.startsWith('/site/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(5) || '/';
    return NextResponse.redirect(url, 301);
  }
  if (PLATFORM_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }
  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? '/site' : `/site${pathname.replace(/\/$/, '')}`;
  return NextResponse.rewrite(url);
}

async function staffSessionAllowed(request, pathname) {
  if (!isAdminSessionApi(pathname)) return false;
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  return isAdminPrincipal(token);
}

// Le statut de maintenance est gardé en mémoire 60 s : sans ce cache, chaque
// visite d'une page de la plateforme déclenchait un second appel serveur et une
// requête en base (grosse consommation CPU sur Vercel).
const STATUS_TTL_MS = 60 * 1000;
let statusCache = { value: false, expires: 0 };

async function siteClosedByAdmin(request) {
  const now = Date.now();
  if (now < statusCache.expires) return statusCache.value;
  try {
    const statusUrl = new URL("/api/site-status", request.url);
    const res = await fetch(statusUrl, { cache: "no-store" });
    const value = res.ok ? (await res.json())?.maintenance === true : false;
    statusCache = { value, expires: now + STATUS_TTL_MS };
    return value;
  } catch {
    statusCache = { value: false, expires: now + STATUS_TTL_MS };
    return false;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/api/site-status") {
    return NextResponse.next();
  }

  if (isSiteHost(request.headers.get('x-forwarded-host') || request.headers.get('host'))) {
    const siteResponse = handleSiteHost(request);
    if (siteResponse) return siteResponse;
  }

  // Le site vitrine est servi à la racine : /site/... redirige vers /...
  if (pathname === '/site' || pathname.startsWith('/site/')) {
    const rootPath = pathname.slice(5) || '/';
    if (isSiteRootPath(rootPath)) {
      const url = request.nextUrl.clone();
      url.pathname = rootPath.replace(/(.)\/$/, '$1');
      return NextResponse.redirect(url, 301);
    }
    // Autre /site/<article> : la page renvoie vers /blog/<article>.
    return NextResponse.next();
  }
  // Il reste visible pendant la maintenance de la plateforme.
  if (isSiteRootPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/' ? '/site' : `/site${pathname.replace(/\/$/, '')}`;
    return NextResponse.rewrite(url);
  }
  if (isSitePath(pathname)) {
    return NextResponse.next();
  }

  if (isMaintenanceMode() || await siteClosedByAdmin(request)) {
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
