"use client";

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { clientAuth, clientDb } from "@/data/firebase/client";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
const AuthUserContext = createContext<User | null>(null);

export function useAuthUser() {
  return useContext(AuthUserContext);
}

async function ensureUserProfile(user: User) {
  const db = clientDb();
  const profileRef = doc(db, "users", user.uid);
  const profile = await getDoc(profileRef);
  const values = {
    displayName: user.displayName ?? user.email ?? "Pessoa usuária",
    email: user.email ?? "",
    photoURL: user.photoURL,
  };
  if (profile.exists()) {
    await setDoc(profileRef, { displayName: values.displayName, photoURL: values.photoURL }, { merge: true });
  } else {
    await setDoc(profileRef, { ...values, createdAt: serverTimestamp() });
  }
}

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (demoMode) {
      const hasDemoCookie = document.cookie.split("; ").some((cookie) => cookie === "session=local-demo");
      if (!hasDemoCookie) router.replace("/");
      queueMicrotask(() => setReady(true));
      return;
    }
    return onAuthStateChanged(clientAuth(), async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setReady(true);
        router.replace("/");
        return;
      }
      try {
        await ensureUserProfile(currentUser);
        setUser(currentUser);
      } catch (error) {
        console.error("Failed to initialize user profile", error);
        await signOut(clientAuth());
        router.replace("/");
      } finally {
        setReady(true);
      }
    });
  }, [router]);

  const canShowChildren = ready && (demoMode || Boolean(user));

  return (
    <AuthUserContext.Provider value={user}>
      <div hidden={!canShowChildren} aria-hidden={!canShowChildren}>
        {children}
      </div>
      {!canShowChildren && (
        <div role="status" className="grid min-h-56 place-items-center">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="size-5 animate-spin rounded-full border-2 border-primary border-r-transparent" />
            Carregando seu espaço...
          </div>
        </div>
      )}
    </AuthUserContext.Provider>
  );
}
