"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { clientAuth } from "@/data/firebase/client";
import { endSession } from "./logout-button";

/** Firestore rules need the client signed in too: if the client lost its login, start over. */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    return onAuthStateChanged(clientAuth(), async (user) => {
      if (user) return;
      await endSession();
      router.replace("/");
      router.refresh();
    });
  }, [router]);

  return children;
}
