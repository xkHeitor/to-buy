"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { clientAuth } from "@/data/firebase/client";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
const AuthUserContext = createContext<User | null>(null);

export function useAuthUser() {
  return useContext(AuthUserContext);
}

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (demoMode) {
      const hasDemoCookie = document.cookie.split("; ").some((cookie) => cookie === "session=local-demo");
      if (!hasDemoCookie) router.replace("/");
      setReady(true);
      return;
    }
    return onAuthStateChanged(clientAuth(), (currentUser) => {
      setUser(currentUser);
      setReady(true);
      if (!currentUser) router.replace("/");
    });
  }, [router]);

  if (!ready || (!demoMode && !user)) {
    return <div className="grid min-h-56 place-items-center"><div className="flex items-center gap-3 text-sm text-muted-foreground"><span className="size-5 animate-spin rounded-full border-2 border-primary border-r-transparent" />Carregando seu espaço...</div></div>;
  }

  return <AuthUserContext.Provider value={user}>{children}</AuthUserContext.Provider>;
}
