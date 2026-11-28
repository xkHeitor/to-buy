import { describe, expect, it } from "vitest";
import { createSession, type AuthPort, type DecodedToken, type UserStore } from "./create-session";

const now = new Date("2026-01-10T12:00:00Z");
const nowSeconds = Math.floor(now.getTime() / 1000);

function makeToken(overrides: Partial<DecodedToken> = {}): DecodedToken {
  return {
    uid: "u1",
    email: "ela@example.com",
    emailVerified: true,
    name: "Ela",
    picture: "https://example.com/p.png",
    authTime: nowSeconds - 30,
    ...overrides,
  };
}

function makeFakes(token: DecodedToken) {
  const upserts: unknown[] = [];
  const auth: AuthPort = {
    verifyIdToken: async () => token,
    createSessionCookie: async (_idToken, expiresInMs) => `cookie-${expiresInMs}`,
  };
  const users: UserStore = { upsertUser: async (user) => void upserts.push(user) };
  return { auth, users, upserts };
}

describe("createSession", () => {
  it("should return a 5-day session cookie when the sign-in is recent and verified", async () => {
    const { auth, users } = makeFakes(makeToken());

    const session = await createSession({ auth, users }, "id-token", now);

    expect(session.maxAgeSeconds).toBe(5 * 24 * 60 * 60);
    expect(session.cookie).toBe(`cookie-${5 * 24 * 60 * 60 * 1000}`);
  });

  it("should store the Google profile when the session is created", async () => {
    const { auth, users, upserts } = makeFakes(makeToken());

    await createSession({ auth, users }, "id-token", now);

    expect(upserts).toEqual([
      {
        uid: "u1",
        displayName: "Ela",
        email: "ela@example.com",
        photoURL: "https://example.com/p.png",
      },
    ]);
  });

  it("should reject when the email is not verified", async () => {
    const { auth, users } = makeFakes(makeToken({ emailVerified: false }));

    await expect(createSession({ auth, users }, "t", now)).rejects.toThrow("email-not-verified");
  });

  it("should reject when the account has no email", async () => {
    const { auth, users } = makeFakes(makeToken({ email: undefined }));

    await expect(createSession({ auth, users }, "t", now)).rejects.toThrow("email-not-verified");
  });

  it("should reject when the sign-in is older than 5 minutes", async () => {
    const { auth, users } = makeFakes(makeToken({ authTime: nowSeconds - 6 * 60 }));

    await expect(createSession({ auth, users }, "t", now)).rejects.toThrow("recent-login-required");
  });

  it("should reject an authentication timestamp in the future", async () => {
    const { auth, users } = makeFakes(makeToken({ authTime: nowSeconds + 61 }));

    await expect(createSession({ auth, users }, "t", now)).rejects.toThrow("invalid-auth-time");
  });

  it("should reject a malformed authentication timestamp", async () => {
    const { auth, users } = makeFakes(makeToken({ authTime: Number.NaN }));

    await expect(createSession({ auth, users }, "t", now)).rejects.toThrow("invalid-auth-time");
  });

  it("should not store the user when the login is rejected", async () => {
    const { auth, users, upserts } = makeFakes(makeToken({ emailVerified: false }));

    await createSession({ auth, users }, "t", now).catch(() => undefined);

    expect(upserts).toHaveLength(0);
  });
});
