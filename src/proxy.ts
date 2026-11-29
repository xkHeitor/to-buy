import { NextResponse, type NextRequest } from "next/server";

// Firebase client sessions are stored by the Firebase Auth SDK, not in a readable cookie.
// Protected application routes are guarded by AuthGate after Firebase restores the session.
export function proxy(request: NextRequest) {
  void request;
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
