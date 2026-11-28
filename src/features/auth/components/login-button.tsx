"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientAuth } from "@/data/firebase/client";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NODE_ENV !== "production";

async function startServerSession(idToken: string): Promise<void> {
  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) throw new Error("session-failed");
}

export function LoginButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function login() {
    setLoading(true);
    setError(null);
    try {
      if (demoMode) {
        document.cookie = "session=local-demo; Path=/; SameSite=Lax";
      } else {
        const credential = await signInWithPopup(clientAuth(), new GoogleAuthProvider());
        await startServerSession(await credential.user.getIdToken());
      }
      router.replace("/lists");
      router.refresh();
    } catch {
      setError("Não deu para entrar agora 🥲 Tente de novo.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={login} disabled={loading} className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-(--shadow-card) transition active:scale-95 disabled:opacity-60">
        {loading ? "Entrando..." : demoMode ? "Experimentar agora" : "Entrar com Google"}
      </button>
      {demoMode && <p className="text-xs text-muted-foreground">Modo demonstração local · sem cadastro</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
