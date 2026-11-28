import { NextResponse, type NextRequest } from "next/server";
import { decideRedirect } from "@/features/auth/route-access";

// Optimistic redirect only (cookie presence). The session is really verified on the server
// in layouts and route handlers via getSessionUser().
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("session");
  const target = decideRedirect(request.nextUrl.pathname, hasSession);
  return target ? NextResponse.redirect(new URL(target, request.url)) : NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
