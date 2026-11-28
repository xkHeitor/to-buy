"use client";

import { useRouter } from "next/navigation";

export function DemoAccount() {
  const router = useRouter();
  function deleteAccount() {
    if (!confirm("Apagar os dados locais desta demonstração? Essa ação não pode ser desfeita.")) return;
    localStorage.removeItem("to-buy-demo-v1");
    document.cookie = "session=; Path=/; Max-Age=0; SameSite=Lax";
    router.replace("/");
    router.refresh();
  }
  return <main className="flex flex-col gap-4"><div><p className="text-sm text-muted-foreground">Seu espaço</p><h1 className="text-3xl font-extrabold">Minha conta 👤</h1></div><section className="rounded-3xl border border-border bg-white p-5"><div className="flex items-center gap-3"><div className="grid size-14 place-items-center rounded-full bg-pastel-lavender text-2xl">🙂</div><div><h2 className="font-bold">Pessoa da demonstração</h2><p className="text-sm text-muted-foreground">demo@to-buy.local</p></div></div><p className="mt-4 text-sm text-muted-foreground">Você está usando o modo local. Nenhuma informação é enviada para um servidor.</p></section><section className="rounded-3xl border border-red-200 bg-white p-5"><h2 className="font-bold text-red-700">Zona de perigo</h2><p className="my-2 text-sm text-muted-foreground">Apaga listas e dados armazenados neste navegador.</p><button onClick={deleteAccount} className="rounded-full border border-red-300 px-4 py-2 text-sm font-bold text-red-700">Apagar meus dados locais</button></section></main>;
}
