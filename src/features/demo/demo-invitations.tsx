"use client";

import { useState, type FormEvent } from "react";
import { useDemo } from "./demo-provider";
import { useAuthUser } from "@/features/auth/components/auth-gate";

export function DemoInvitations() {
  const { lists, invitations, createInvitation, acceptInvitation, declineInvitation } = useDemo();
  const user = useAuthUser();
  const currentUid = user?.uid ?? "local-demo-user";
  const manageableLists = lists.filter((list) => list.members?.some((member) => member.id === currentUid && member.role === "owner"));
  const [listId, setListId] = useState(manageableLists[0]?.id ?? "");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const selectedListId = listId || manageableLists[0]?.id || "";
    if (!email.includes("@") || !selectedListId) return;
    try {
      await createInvitation(selectedListId, email.trim().toLowerCase(), role);
      setEmail("");
      setNotice("Convite criado! Copie o link e envie para a pessoa.");
    } catch {
      setError("Não foi possível criar o convite. Confira se você é dono da lista e se o Firebase Admin está configurado.");
    }
  }

  async function respond(id: string, action: "accept" | "decline") {
    setError(null);
    try {
      if (action === "accept") await acceptInvitation(id);
      else await declineInvitation(id);
    } catch {
      setError("Não foi possível processar esse convite. Confira se ele ainda está válido e se o e-mail da conta é o convidado.");
    }
  }

  async function copyInviteLink(id: string, token?: string) {
    if (!token) return;
    const url = window.location.origin + "/invitations?invitationId=" + id + "&token=" + token;
    await navigator.clipboard.writeText(url);
    setNotice("Link copiado! Agora é só compartilhar. 💌");
  }

  return (
    <main className="flex min-w-0 flex-col gap-4 sm:gap-5">
      <div><p className="text-sm text-muted-foreground">Compras em equipe</p><h1 className="text-2xl font-extrabold sm:text-3xl">Convites 💌</h1><p className="mt-1 text-sm text-muted-foreground">Compartilhe uma lista com quem vai comprar junto com você.</p></div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-pastel-mint p-3 text-sm">{notice}</p>}
      <section className="rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card) sm:p-5">
        <h2 className="font-bold">Convidar alguém</h2>
        {manageableLists.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Você precisa ser dono de uma lista para convidar participantes.</p> : <form onSubmit={invite} className="mt-4 flex flex-col gap-3">
          <label className="text-sm font-semibold">Lista<select value={listId || manageableLists[0]?.id || ""} onChange={(event) => setListId(event.target.value)} className="mt-1 w-full rounded-xl border border-border p-3">{manageableLists.map((list) => <option key={list.id} value={list.id}>{list.emoji} {list.name}</option>)}</select></label>
          <label className="text-sm font-semibold">E-mail<input type="email" required placeholder="email@exemplo.com" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-border p-3"/></label>
          <label className="text-sm font-semibold">Permissão<select value={role} onChange={(event) => setRole(event.target.value as "editor" | "viewer")} className="mt-1 w-full rounded-xl border border-border p-3"><option value="editor">Editor — pode editar itens e categorias</option><option value="viewer">Leitor — somente visualizar</option></select></label>
          <button disabled={!listId && manageableLists.length === 0} className="min-h-12 w-full rounded-full bg-primary px-5 py-3 font-bold disabled:opacity-50 sm:w-auto">Criar convite</button>
        </form>}
      </section>
      <section className="rounded-3xl border border-border bg-white p-5">
        <h2 className="font-bold">Convites enviados e recebidos</h2>
        {invitations.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nenhum convite por enquanto.</p> : <ul className="mt-3 space-y-3">{invitations.map((invite) => <li key={invite.id} className="rounded-2xl bg-muted p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{invite.email}</span><span className="rounded-full bg-white px-2 py-1 text-xs">{invite.role === "editor" ? "Editor" : "Leitor"} · {invite.status === "pending" ? "Pendente" : invite.status === "accepted" ? "Aceito" : invite.status === "expired" ? "Expirado" : "Recusado"}</span></div>
          <p className="mt-1 text-xs text-muted-foreground">{lists.find((list) => list.id === invite.listId)?.name ?? "Lista compartilhada"}</p>
          {invite.status === "pending" && <div className="mt-3 flex flex-wrap gap-2">
            {invite.direction === "sent" ? <button onClick={() => copyInviteLink(invite.id, invite.token)} className="min-h-11 rounded-full bg-white px-4 py-2 text-sm font-bold">Copiar link</button> : <><button onClick={() => respond(invite.id, "accept")} className="min-h-11 rounded-full bg-pastel-mint px-4 py-2 text-sm font-bold">Aceitar</button><button onClick={() => respond(invite.id, "decline")} className="min-h-11 rounded-full bg-white px-4 py-2 text-sm">Recusar</button></>}
          </div>}
        </li>)}</ul>}
      </section>
    </main>
  );
}
