"use client";

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleLogout() {
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      await endSession();
      router.replace("/");
      router.refresh();
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span role="alert" className="text-xs text-red-700">Não foi possível sair.</span>}
      <button type="button" disabled={pending} onClick={handleLogout} className="flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground underline disabled:opacity-50">
        {pending && <span aria-hidden="true" className="size-3 animate-spin rounded-full border-2 border-current border-r-transparent" />}
        {pending ? "Saindo..." : "Sair"}
      </button>
    </div>
  );
}
