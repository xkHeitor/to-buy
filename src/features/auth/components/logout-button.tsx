"use client";

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { clientAuth } from "@/data/firebase/client";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export async function endSession(): Promise<void> {
  if (demoMode) {
    document.cookie = "session=; Path=/; Max-Age=0; SameSite=Lax";
    return;
  }
  await signOut(clientAuth());
}

export function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    await endSession();
    router.replace("/");
    router.refresh();
  }
  return <button type="button" onClick={handleLogout} className="min-h-10 rounded-full px-3 text-sm font-semibold text-muted-foreground underline">Sair</button>;
}
