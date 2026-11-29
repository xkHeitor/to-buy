"use client";

import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { clientAuth } from "@/data/firebase/client";
import { useAuthUser } from "@/features/auth/components/auth-gate";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export function DemoAccount() {
  const router = useRouter();
  const user = useAuthUser();
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const email = user?.email ?? "demo@to-buy.local";

  async function deleteAccount() {
    if (confirmation.trim().toLowerCase() !== email.toLowerCase()) return;
    setDeleting(true);
    setError(null);
    try {
      if (demoMode) {
        localStorage.removeItem("to-buy-demo-v1");
        document.cookie = "session=; Path=/; Max-Age=0; SameSite=Lax";
      } else if (user) {
        const idToken = await user.getIdToken(true);
        const response = await fetch("/api/account", { method: "DELETE", headers: { Authorization: "Bearer " + idToken } });
        if (!response.ok) throw new Error("account-delete-failed");
        await signOut(clientAuth());
      }
      setConfirmOpen(false);
      router.replace("/");
      router.refresh();
    } catch {
      setError("Não foi possível excluir a conta. Talvez seja necessário entrar novamente e tentar outra vez.");
      setDeleting(false);
    }
  }

  return (
    <main className="flex flex-col gap-4">
      <div><p className="text-sm text-muted-foreground">Seu espaço</p><h1 className="text-2xl font-extrabold sm:text-3xl">Minha conta 👤</h1></div>
      <section className="min-w-0 rounded-3xl border border-border bg-white p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          {user?.photoURL ? <img src={user.photoURL} alt="" className="size-14 rounded-full" /> : <div className="grid size-14 place-items-center rounded-full bg-pastel-lavender text-2xl">🙂</div>}
          <div className="min-w-0"><h2 className="break-words font-bold">{user?.displayName ?? "Pessoa da demonstração"}</h2><p className="text-sm text-muted-foreground">{email}</p></div>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{demoMode ? "Modo de demonstração local. Os dados ficam salvos neste navegador." : "Sua conta Google está conectada ao to-buy."}</p>
      </section>
      <section className="min-w-0 rounded-3xl border border-red-200 bg-white p-4 sm:p-5">
        <h2 className="font-bold text-red-700">Zona de perigo</h2>
        <p className="my-2 text-sm text-muted-foreground">A exclusão remove seu perfil, convites e sua participação nas listas. Se você for o único participante de uma lista, ela também será excluída.</p>
        <label className="block text-sm font-semibold">Digite seu e-mail para confirmar
          <input type="email" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder={email} className="mt-2 min-h-12 w-full rounded-2xl border border-border p-3" />
        </label>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button disabled={deleting || confirmation.trim().toLowerCase() !== email.toLowerCase()} onClick={() => setConfirmOpen(true)} className="mt-4 min-h-12 w-full rounded-full border border-red-300 px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-40 sm:w-auto">{deleting ? "Excluindo..." : "Excluir minha conta"}</button>
      </section>
      <ConfirmDialog
        open={confirmOpen}
        title="Excluir sua conta definitivamente?"
        description="Seu perfil, convites e participações serão removidos. Listas em que você é o único participante também serão excluídas. Esta ação não pode ser desfeita."
        confirmLabel="Excluir minha conta"
        destructive
        pending={deleting}
        onClose={() => setConfirmOpen(false)}
        onConfirm={deleteAccount}
      >
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </ConfirmDialog>
    </main>
  );
}
