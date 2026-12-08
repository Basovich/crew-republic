import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import {
  PASSWORD_GATE_COOKIE_NAME,
  isPasswordGateEnabled,
  verifyAccessToken,
} from "./lib/auth/passwordGate";

const handleI18nRouting = createMiddleware(routing);

const SHOP_URL = "https://www.crew-republic-shop.de/";

const LEGACY_301_REDIRECTS: Record<string, string> = {
  // Legacy product & category pages
  "/en/drunken-sailor": "/drunken-sailor",
  "/en/jackpot": "/jackpot",
  "/en/fireside": "/fireside",
  "/trooper": "/",
  "/en/trooper": "/",
  "/biere": "/",
  "/4-crew-brews": "/",
  "/product-category/crew-brews": "/",
  "/produkt-kategorie/mixkisten": "/",

  // Legacy brand story & contact pages
  "/crew-story": "/brand-story",
  "/meetthebrewery": "/brand-story",
  "/meetthecrew2023": "/brand-story",
  "/en/crew-story": "/brand-story",
  "/en/meetthebrewery": "/brand-story",
  "/en/meetthecrew2023": "/brand-story",
  "/kontakt": "/contact",
  "/en/kontakt": "/contact",

  // Legacy legal pages
  "/impressum": "/imprint",
  "/en/impressum": "/imprint",
  "/datenschutzerklaerung": "/privacy-policy",
  "/en/datenschutzerklaerung": "/privacy-policy",
  "/agb": "/",
  "/en/agb": "/",
  "/allgemeine-geschaeftsbedingungen": "/",

  // Legacy shop, cart & login
  "/shop": SHOP_URL,
  "/en/shop": SHOP_URL,
  "/order": SHOP_URL,
  "/login": SHOP_URL,

  // Legacy root EN
  "/en": "/",
};

function getLegacyRedirectTarget(pathname: string): string | null {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  const lower = normalized.toLowerCase();

  if (LEGACY_301_REDIRECTS[lower]) {
    return LEGACY_301_REDIRECTS[lower];
  }

  // Removed languages (/fr, /fr/*, /it, /it/*)
  if (
    lower === "/fr" ||
    lower.startsWith("/fr/") ||
    lower === "/it" ||
    lower.startsWith("/it/")
  ) {
    return "/";
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isUnlockPath =
    pathname === "/unlock" ||
    pathname === "/en/unlock" ||
    pathname === "/de/unlock";

  if (isPasswordGateEnabled()) {
    const token = request.cookies.get(PASSWORD_GATE_COOKIE_NAME)?.value;
    const isValid = await verifyAccessToken(token);

    if (!isValid) {
      // Allow Server Action POST requests (e.g. password form submission) to reach the handler
      const isServerAction =
        request.method === "POST" && request.headers.has("next-action");

      if (!isServerAction) {
        const unlockUrl = new URL(`/${routing.defaultLocale}/unlock`, request.url);
        const rewriteResponse = NextResponse.rewrite(unlockUrl);
        if (token) {
          rewriteResponse.cookies.delete(PASSWORD_GATE_COOKIE_NAME);
        }
        rewriteResponse.headers.set("x-password-gate-verified", "0");
        return rewriteResponse;
      }
    } else if (isUnlockPath) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  } else if (isUnlockPath) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const legacyTarget = getLegacyRedirectTarget(pathname);
  if (legacyTarget) {
    const destination = legacyTarget.startsWith("http")
      ? legacyTarget
      : new URL(legacyTarget, request.url);
    return NextResponse.redirect(destination, 301);
  }

  // Normalize any other trailing-slash path with 301 instead of Next.js default 308
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const cleanTarget = `${pathname.slice(0, -1)}${request.nextUrl.search}`;
    return NextResponse.redirect(new URL(cleanTarget, request.url), 301);
  }

  const response = handleI18nRouting(request);
  response.headers.set("x-password-gate-verified", "1");

  return response;
}

export default proxy;

export const config = {
  // Match all request paths except for:
  // - API routes (/api/*)
  // - Next.js internals (_next/*, _vercel/*)
  // - Static files (.ico, .png, .jpg, .svg, etc.)
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
