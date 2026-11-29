"use client";

import { useRef, useState, type FormEvent } from "react";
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
  const [creating, setCreating] = useState(false);
  const [responding, setResponding] = useState<string[]>([]);
  const creatingRef = useRef(false);
  const respondingRef = useRef(new Set<string>());

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creatingRef.current) return;
    const selectedListId = listId || manageableLists[0]?.id || "";
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes("@") || !selectedListId) return;

    creatingRef.current = true;
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      await createInvitation(selectedListId, normalizedEmail, role);
      setEmail("");
      setNotice("Convite criado! Copie o link e envie para a pessoa.");
    } catch {
      setError("Não foi possível criar o convite. Confira se você é dono da lista e se o Firebase Admin está configurado. Se já existe um convite pendente, use o link enviado anteriormente.");
    } finally {
      creatingRef.current = false;
      setCreating(false);
    }
  }

  async function respond(id: string, action: "accept" | "decline") {
    if (respondingRef.current.has(id)) return;
    respondingRef.current.add(id);
    setResponding((current) => [...current, id]);
    setError(null);
    try {
      if (action === "accept") await acceptInvitation(id);
      else await declineInvitation(id);
    } catch {
      setError("Não foi possível processar esse convite. Confira se ele ainda está válido e se o e-mail da conta é o convidado.");
    } finally {
      respondingRef.current.delete(id);
      setResponding((current) => current.filter((entry) => entry !== id));
    }
  }

  async function copyInviteLink(id: string, token?: string) {
    if (!token) return;
    try {
      const url = window.location.origin + "/invitations?invitationId=" + id + "&token=" + token;
      await navigator.clipboard.writeText(url);
      setNotice("Link copiado! Agora é só compartilhar. 💌");
    } catch {
      setError("Não foi possível copiar o link. Verifique a permissão da área de transferência do navegador.");
    }
  }

  return (
    <main className="flex min-w-0 flex-col gap-4 sm:gap-5">
      <div><p className="text-sm text-muted-foreground">Compras em equipe</p><h1 className="text-2xl font-extrabold sm:text-3xl">Convites 💌</h1><p className="mt-1 text-sm text-muted-foreground">Compartilhe uma lista com quem vai comprar junto com você.</p></div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-pastel-mint p-3 text-sm">{notice}</p>}
      <section className="rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card) sm:p-5">
        <h2 className="font-bold">Convidar alguém</h2>
        {manageableLists.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Você precisa ser dono de uma lista para convidar participantes.</p> : <form onSubmit={invite} className="mt-4 flex flex-col gap-3" aria-busy={creating}>
          <label className="text-sm font-semibold">Lista<select disabled={creating} value={listId || manageableLists[0]?.id || ""} onChange={(event) => setListId(event.target.value)} className="mt-1 w-full rounded-xl border border-border p-3 disabled:opacity-60">{manageableLists.map((list) => <option key={list.id} value={list.id}>{list.emoji} {list.name}</option>)}</select></label>
          <label className="text-sm font-semibold">E-mail<input type="email" required placeholder="email@exemplo.com" value={email} disabled={creating} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-border p-3 disabled:opacity-60"/></label>
          <label className="text-sm font-semibold">Permissão<select disabled={creating} value={role} onChange={(event) => setRole(event.target.value as "editor" | "viewer")} className="mt-1 w-full rounded-xl border border-border p-3 disabled:opacity-60"><option value="editor">Editor — pode editar itens e categorias</option><option value="viewer">Leitor — somente visualizar</option></select></label>
          <button type="submit" disabled={creating || !email.trim() || !listId && manageableLists.length === 0} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
            {creating && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
            {creating ? "Enviando convite..." : "Criar convite"}
          </button>
        </form>}
      </section>
      <section className="rounded-3xl border border-border bg-white p-5">
        <h2 className="font-bold">Convites enviados e recebidos</h2>
        {invitations.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nenhum convite por enquanto.</p> : <ul className="mt-3 space-y-3">{invitations.map((invite) => {
          const pending = responding.includes(invite.id);
          return <li key={invite.id} className="rounded-2xl bg-muted p-3" aria-busy={pending}>
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{invite.email}</span><span className="rounded-full bg-white px-2 py-1 text-xs">{invite.role === "editor" ? "Editor" : "Leitor"} · {invite.status === "pending" ? "Pendente" : invite.status === "accepted" ? "Aceito" : invite.status === "expired" ? "Expirado" : "Recusado"}</span></div>
            <p className="mt-1 text-xs text-muted-foreground">{lists.find((list) => list.id === invite.listId)?.name ?? "Lista compartilhada"}</p>
            {invite.status === "pending" && <div className="mt-3 flex flex-wrap gap-2">
              {invite.direction === "sent" ? <button type="button" disabled={pending} onClick={() => void copyInviteLink(invite.id, invite.token)} className="min-h-11 rounded-full bg-white px-4 py-2 text-sm font-bold disabled:opacity-50">Copiar link</button> : <><button type="button" disabled={pending} onClick={() => void respond(invite.id, "accept")} className="flex min-h-11 items-center gap-2 rounded-full bg-pastel-mint px-4 py-2 text-sm font-bold disabled:opacity-50">{pending && <span aria-hidden="true" className="size-3 animate-spin rounded-full border-2 border-current border-r-transparent" />}Aceitar</button><button type="button" disabled={pending} onClick={() => void respond(invite.id, "decline")} className="min-h-11 rounded-full bg-white px-4 py-2 text-sm disabled:opacity-50">Recusar</button></>}
            </div>}
          </li>;
        })}</ul>}
      </section>
    </main>
  );
}
