"use client";

import { useState } from "react";

export function DemoInvitations() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [sent, setSent] = useState<string[]>([]);
  function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@")) return;
    setSent((items) => [...items, email.trim()]);
    setEmail("");
  }
  return <main className="flex flex-col gap-5"><div><p className="text-sm text-muted-foreground">Compras em equipe</p><h1 className="text-3xl font-extrabold">Convites 💌</h1></div><section className="rounded-3xl border border-border bg-white p-5"><h2 className="font-bold">Convidar alguém</h2><p className="mt-1 text-sm text-muted-foreground">No modo local, os convites são simulados e não enviam e-mail.</p><form onSubmit={invite} className="mt-4 flex flex-col gap-3"><input type="email" required placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-border p-3"/><select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-xl border border-border p-3"><option value="editor">Editor — pode editar listas</option><option value="viewer">Leitor — somente visualizar</option></select><button className="rounded-full bg-primary px-5 py-3 font-bold">Gerar convite de demonstração</button></form></section><section className="rounded-3xl border border-border bg-white p-5"><h2 className="font-bold">Convites criados</h2>{sent.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nenhum convite por enquanto.</p> : <ul className="mt-3 space-y-2">{sent.map((item) => <li key={item} className="flex items-center justify-between rounded-xl bg-muted p-3 text-sm"><span>{item}</span><span className="rounded-full bg-pastel-mint px-2 py-1 text-xs">{role}</span></li>)}</ul>}</section></main>;
}
