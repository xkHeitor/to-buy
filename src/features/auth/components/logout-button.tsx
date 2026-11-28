"use client";

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { clientAuth } from "@/data/firebase/client";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NODE_ENV !== "production";

export async function endSession(): Promise<void> {
  if (demoMode) {
    document.cookie = "session=; Path=/; Max-Age=0; SameSite=Lax";
    return;
  }
  try {
    await signOut(clientAuth());
  } finally {
    await fetch("/api/auth/session", { method: "DELETE" });
  }
}

export function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    await endSession();
    router.replace("/");
    router.refresh();
  }
  return <button type="button" onClick={handleLogout} className="text-sm text-muted-foreground underline">Sair</button>;
}
