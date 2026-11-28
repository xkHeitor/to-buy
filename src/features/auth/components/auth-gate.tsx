"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { clientAuth } from "@/data/firebase/client";
import { endSession } from "./logout-button";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NODE_ENV !== "production";

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    if (demoMode) return;
    return onAuthStateChanged(clientAuth(), async (user) => {
      if (user) return;
      await endSession();
      router.replace("/");
      router.refresh();
    });
  }, [router]);
  return children;
}
