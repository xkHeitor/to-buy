"use client";

import { useState, type FormEvent } from "react";
import { useDemo } from "./demo-provider";

export function DemoInvitations() {
  const { lists, invitations, createInvitation, acceptInvitation, declineInvitation } = useDemo();
  const [listId, setListId] = useState(lists[0]?.id ?? "");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@") || !listId) return;
    createInvitation(listId, email.trim().toLowerCase(), role);
    setEmail("");
  }
  return <main className="flex flex-col gap-5">
    <div><p className="text-sm text-muted-foreground">Compras em equipe</p><h1 className="text-3xl font-extrabold">Convites 💌</h1></div>
    <section className="rounded-3xl border border-border bg-white p-5">
      <h2 className="font-bold">Convidar alguém</h2>
      <p className="mt-1 text-sm text-muted-foreground">Simulação local: você pode testar os papéis e o fluxo de aceite sem enviar e-mail.</p>
      {lists.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Crie uma lista antes de convidar alguém.</p> : <form onSubmit={invite} className="mt-4 flex flex-col gap-3">
        <label className="text-sm font-semibold">Lista<select value={listId} onChange={(e) => setListId(e.target.value)} className="mt-1 w-full rounded-xl border border-border p-3">{lists.map((list) => <option key={list.id} value={list.id}>{list.emoji} {list.name}</option>)}</select></label>
        <label className="text-sm font-semibold">E-mail<input type="email" required placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-border p-3"/></label>
        <label className="text-sm font-semibold">Permissão<select value={role} onChange={(e) => setRole(e.target.value as "editor" | "viewer")} className="mt-1 w-full rounded-xl border border-border p-3"><option value="editor">Editor — pode editar listas</option><option value="viewer">Leitor — somente visualizar</option></select></label>
        <button className="rounded-full bg-primary px-5 py-3 font-bold">Criar convite</button>
      </form>}
    </section>
    <section className="rounded-3xl border border-border bg-white p-5">
      <h2 className="font-bold">Convites e participantes</h2>
      {invitations.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nenhum convite por enquanto.</p> : <ul className="mt-3 space-y-3">{invitations.map((invite) => <li key={invite.id} className="rounded-2xl bg-muted p-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{invite.email}</span><span className="rounded-full bg-white px-2 py-1 text-xs">{invite.role === "editor" ? "Editor" : "Leitor"} · {invite.status === "pending" ? "Pendente" : invite.status === "accepted" ? "Aceito" : "Recusado"}</span></div><p className="mt-1 text-xs text-muted-foreground">{lists.find((list) => list.id === invite.listId)?.name ?? "Lista removida"}</p>{invite.status === "pending" && <div className="mt-3 flex gap-2"><button onClick={() => acceptInvitation(invite.id)} className="rounded-full bg-pastel-mint px-3 py-1 text-sm font-bold">Simular aceite</button><button onClick={() => declineInvitation(invite.id)} className="rounded-full bg-white px-3 py-1 text-sm">Recusar</button></div>}</li>)}</ul>}
    </section>
    <p className="text-center text-xs text-muted-foreground">Modo local: convites e permissões são armazenados apenas neste navegador.</p>
  </main>;
}
