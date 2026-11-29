"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientAuth } from "@/data/firebase/client";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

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
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await signInWithPopup(clientAuth(), provider);
      }
      router.replace("/lists");
      router.refresh();
    } catch (cause) {
      console.error("Google sign-in failed", cause);
      setError("Não foi possível entrar agora. Confira sua conexão e tente novamente.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={login} disabled={loading} className="flex items-center gap-3 rounded-full bg-white px-6 py-3 font-bold shadow-(--shadow-card) ring-1 ring-border transition hover:-translate-y-0.5 disabled:opacity-60">
        {loading ? <span className="size-5 animate-spin rounded-full border-2 border-current border-r-transparent" /> : <GoogleMark />}
        {loading ? "Conectando..." : demoMode ? "Experimentar demonstração" : "Continuar com Google"}
      </button>
      {demoMode && <p className="text-xs text-muted-foreground">Modo de demonstração local · sem cadastro</p>}
      {error && <p role="alert" className="max-w-xs text-sm text-red-700">{error}</p>}
    </div>
  );
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5"><path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#4A90E2" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"/></svg>;
}
