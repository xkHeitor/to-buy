"use client";

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { clientAuth } from "@/data/firebase/client";

export async function endSession(): Promise<void> {
  try {
    await signOut(clientAuth());
  } finally {
    // Always clear the httpOnly cookie, even if Firebase client sign-out fails.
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

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="text-muted-foreground text-sm underline"
    >
      Sair
    </button>
  );
}
