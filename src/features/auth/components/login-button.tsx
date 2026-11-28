"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientAuth } from "@/data/firebase/client";

async function startServerSession(idToken: string): Promise<void> {
  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) throw new Error("session-failed");
}

function useGoogleLogin() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function login() {
    setLoading(true);
    setError(null);
    try {
      const credential = await signInWithPopup(clientAuth(), new GoogleAuthProvider());
      await startServerSession(await credential.user.getIdToken());
      router.replace("/lists");
      router.refresh();
    } catch {
      setError("Não deu para entrar agora 🥲 Tente de novo.");
      setLoading(false);
    }
  }

  return { login, loading, error };
}

export function LoginButton() {
  const { login, loading, error } = useGoogleLogin();

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={login}
        disabled={loading}
        className="bg-primary text-primary-foreground rounded-full px-6 py-3 font-bold shadow-(--shadow-card) transition active:scale-95 disabled:opacity-60"
      >
        {loading ? "Entrando..." : "Entrar com Google"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
