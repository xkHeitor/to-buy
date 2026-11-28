import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession } from "@/features/auth/server/create-session";
import { adminAuthPort, adminUserStore } from "@/features/auth/server/admin-ports";
import { SESSION_COOKIE } from "@/features/auth/server/session";

const bodySchema = z.object({ idToken: z.string().min(1) });
const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid-request" }, { status: 400 });

  try {
    const deps = { auth: adminAuthPort, users: adminUserStore };
    const session = await createSession(deps, body.data.idToken, new Date());
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, session.cookie, {
      ...cookieBase,
      maxAge: session.maxAgeSeconds,
    });
    return response;
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "email-not-verified" || error.message === "recent-login-required" ||
        error.message === "invalid-auth-time")
    ) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    console.error("Failed to create authenticated session", error);
    return NextResponse.json({ error: "internal-error" }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...cookieBase, maxAge: 0 });
  return response;
}
