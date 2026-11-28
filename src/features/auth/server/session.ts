import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { adminAuth } from "@/data/firebase/admin";

export const SESSION_COOKIE = "session";

export interface SessionUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

/** Verifies the session cookie (with revocation check). Returns null when absent or invalid. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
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
