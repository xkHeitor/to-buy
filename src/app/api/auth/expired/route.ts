import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/features/auth/server/session";

// Invalid/expired session cookie: clear it and go back to the login page (avoids redirect loops).
export function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
