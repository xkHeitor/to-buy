import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { adminAuth } from "@/data/firebase/admin";

export const SESSION_COOKIE = "session";
const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NODE_ENV !== "production";

export interface SessionUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

/** Verifies Firebase sessions; local-demo is accepted only in development/demo mode. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  if (demoMode && cookie === "local-demo") {
    return { uid: "local-demo-user", email: "demo@to-buy.local", displayName: "Pessoa da demonstração", photoURL: null };
  }
  try {
    const token = await adminAuth().verifySessionCookie(cookie, true);
    return {
      uid: token.uid,
      email: token.email ?? "",
      displayName: (token.name as string | undefined) ?? token.email ?? "",
      photoURL: token.picture ?? null,
    };
  } catch {
    return null;
  }
});
