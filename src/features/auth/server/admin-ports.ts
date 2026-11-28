import "server-only";
import { adminAuth, adminDb } from "@/data/firebase/admin";
import type { AuthPort, UserStore } from "./create-session";

export const adminAuthPort: AuthPort = {
  async verifyIdToken(idToken) {
    const token = await adminAuth().verifyIdToken(idToken);
    return {
      uid: token.uid,
      email: token.email,
      emailVerified: token.email_verified === true,
      name: token.name as string | undefined,
      picture: token.picture,
      authTime: token.auth_time,
    };
  },
  createSessionCookie: (idToken, expiresIn) =>
    adminAuth().createSessionCookie(idToken, { expiresIn }),
};

export const adminUserStore: UserStore = {
  async upsertUser(user) {
    const ref = adminDb().collection("users").doc(user.uid);
    const profile = { displayName: user.displayName, email: user.email, photoURL: user.photoURL };
    const existing = await ref.get();
    await ref.set(existing.exists ? profile : { ...profile, createdAt: new Date() }, {
      merge: true,
    });
  },
};
