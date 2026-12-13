import { NextResponse } from "next/server";

/**
 * Opt-in protection for the admin system and its APIs (safeguarding).
 *
 * Set ADMIN_PASSWORD in the environment to require HTTP Basic auth
 * (username `admin`) for everything under /admin and all API routes except
 * the public contribution intake (POST /api/submissions). Leave it unset —
 * local development — and no gate is applied.
 */
export function middleware(req: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return NextResponse.next();

  const url = new URL(req.url);
  const isPublicSubmission =
    url.pathname === "/api/submissions" && req.method === "POST";
  if (isPublicSubmission) return NextResponse.next();

  const auth = req.headers.get("authorization");
  const expected = `Basic ${btoa(`admin:${password}`)}`;
  if (auth === expected) return NextResponse.next();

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
