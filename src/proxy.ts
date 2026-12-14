import { NextResponse } from "next/server";
import { OWNER_COOKIE } from "@/lib/owner-cookie";

/**
 * Opt-in protection for the admin system and its APIs (safeguarding).
 *
 * Set ADMIN_PASSWORD in the environment to require HTTP Basic auth
 * (username `admin`) for everything under /admin and all API routes except
 * the public contribution intake (POST /api/submissions). Leave it unset —
 * local development — and no gate is applied.
 */
export function proxy(req: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return NextResponse.next();

  const url = new URL(req.url);
  // Public intake: contribution submissions, the direct-to-storage upload
  // token exchange used by the Contribute form, and RSVP sign-ups for the
  // Summer 2028 date (POST only — GET stays gated).
  const isPublicIntake =
    (url.pathname === "/api/submissions" ||
      url.pathname === "/api/upload" ||
      url.pathname === "/api/rsvp") &&
    req.method === "POST";
  if (isPublicIntake) return NextResponse.next();

  // Decode the incoming header instead of encoding the expected one, so an
  // unusual password (colons, non-Latin characters) can never throw inside
  // the proxy and turn every /admin and /api response into a 500.
  const auth = req.headers.get("authorization");
  const match = auth ? /^Basic\s+(.+)$/i.exec(auth) : null;
  if (match) {
    try {
      const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0));
      const decoded = new TextDecoder("utf-8").decode(bytes);
      const sep = decoded.indexOf(":");
      if (
        sep >= 0 &&
        decoded.slice(0, sep) === "admin" &&
        decoded.slice(sep + 1) === password
      ) {
        // Owner recognised: mark this browser so its own visits are not
        // counted in the public page-view stats (see trackPageView).
        const res = NextResponse.next();
        res.cookies.set(OWNER_COOKIE, "1", {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30, //30 days
          secure: process.env.VERCEL === "1",
        });
        return res;
      }
    } catch {
      // Malformed header — treated as unauthenticated below.
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="NMLL Archive Admin", charset="UTF-8"',
      "Content-Type": "text/plain",
    },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
