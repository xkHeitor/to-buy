export interface DecodedToken {
  uid: string;
  email?: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
  authTime: number;
}

export interface AuthPort {
  verifyIdToken: (idToken: string) => Promise<DecodedToken>;
  createSessionCookie: (idToken: string, expiresInMs: number) => Promise<string>;
}

export interface UserStore {
  upsertUser: (user: {
    uid: string;
    displayName: string;
    email: string;
    photoURL: string | null;
  }) => Promise<void>;
}

export const SESSION_MAX_AGE_SECONDS = 5 * 24 * 60 * 60;
const RECENT_LOGIN_WINDOW_SECONDS = 5 * 60;

export async function createSession(
  deps: { auth: AuthPort; users: UserStore },
  idToken: string,
  now: Date,
): Promise<{ cookie: string; maxAgeSeconds: number }> {
  const token = await deps.auth.verifyIdToken(idToken);
  if (!token.email || !token.emailVerified) throw new Error("email-not-verified");
  const nowSeconds = Math.floor(now.getTime() / 1000);
  if (!Number.isFinite(token.authTime) || token.authTime < 0 || token.authTime > nowSeconds + 60) {
    throw new Error("invalid-auth-time");
  }
  if (nowSeconds - token.authTime > RECENT_LOGIN_WINDOW_SECONDS) {
    throw new Error("recent-login-required");
  }

  await deps.users.upsertUser({
    uid: token.uid,
    displayName: token.name ?? token.email,
    email: token.email,
    photoURL: token.picture ?? null,
  });
  const cookie = await deps.auth.createSessionCookie(idToken, SESSION_MAX_AGE_SECONDS * 1000);
  return { cookie, maxAgeSeconds: SESSION_MAX_AGE_SECONDS };
}
