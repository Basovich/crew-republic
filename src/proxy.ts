import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import {
  PASSWORD_GATE_COOKIE_NAME,
  isPasswordGateEnabled,
  verifyAccessToken,
} from "./lib/auth/passwordGate";

const handleI18nRouting = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const response = handleI18nRouting(request);

  if (isPasswordGateEnabled()) {
    const token = request.cookies.get(PASSWORD_GATE_COOKIE_NAME)?.value;
    const isValid = await verifyAccessToken(token);

    // Strip any manually forged or expired access token cookie at the edge/proxy layer
    if (token && !isValid) {
      response.cookies.delete(PASSWORD_GATE_COOKIE_NAME);
    }

    response.headers.set("x-password-gate-verified", isValid ? "1" : "0");
  } else {
    response.headers.set("x-password-gate-verified", "1");
  }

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
