"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useDemo } from "./demo-provider";
import { useAuthUser } from "@/features/auth/components/auth-gate";

type InvitationTab = "received" | "sent";
type DateFilter = "15" | "all";
const PAGE_SIZE = 5;

function formatDate(value?: string) {
  if (!value) return "Data não disponível";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não disponível";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function invitationStatus(status: string) {
  switch (status) {
    case "accepted": return { label: "Aceito", className: "bg-pastel-mint text-emerald-900" };
    case "declined": return { label: "Recusado", className: "bg-pastel-pink text-rose-900" };
    case "expired": return { label: "Expirado", className: "bg-pastel-gray text-muted-foreground" };
    default: return { label: "Pendente", className: "bg-pastel-yellow text-amber-900" };
  }
}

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
  const [activeTab, setActiveTab] = useState<InvitationTab>("received");
  const [dateFilter, setDateFilter] = useState<DateFilter>("15");
  const [page, setPage] = useState(0);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    queueMicrotask(() => setNow(Date.now()));
  }, []);

  const creatingRef = useRef(false);
  const respondingRef = useRef(new Set<string>());

  const visibleInvitations = useMemo(() => {
    const cutoff = now === null ? null : now - 15 * 24 * 60 * 60 * 1000;
    return invitations
      .filter((invite) => (invite.direction ?? "received") === activeTab)
      .filter((invite) => {
        if (dateFilter === "all") return true;
        if (cutoff === null) return true;
        if (!invite.createdAt) return false;
        const createdAt = new Date(invite.createdAt).getTime();
        return Number.isFinite(createdAt) && createdAt >= cutoff;
      })
      .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
  }, [activeTab, dateFilter, invitations, now]);

  const pageCount = Math.max(1, Math.ceil(visibleInvitations.length / PAGE_SIZE));
  const paginatedInvitations = visibleInvitations.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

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
      setActiveTab("sent");
      setDateFilter("15");
      setPage(0);
      setNotice("Convite criado! Ele já aparece na sua lista de enviados.");
    } catch (error) {
      const code = error instanceof Error ? error.message : "invitation-create-failed";
      const messages: Record<string, string> = {
        "already-member": "Essa pessoa já participa desta lista. Você pode gerenciar a permissão dela na própria lista.",
        "cannot-invite-yourself": "Você não pode enviar um convite para o seu próprio e-mail.",
        "verified-email-required": "Sua conta precisa ter um e-mail verificado para enviar convites.",
        forbidden: "Você precisa ser dono desta lista para convidar participantes.",
        "invitation-link-unavailable": "Já existe um convite, mas não foi possível recuperar o link. Tente novamente.",
      };
      setError(messages[code] ?? "Não foi possível criar o convite. Confira sua conexão e tente novamente.");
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

  function changeTab(tab: InvitationTab) {
    setActiveTab(tab);
    setPage(0);
    setError(null);
    setNotice(null);
  }

  function changeDateFilter(value: DateFilter) {
    setDateFilter(value);
    setPage(0);
  }

  return (
    <main className="flex min-w-0 flex-col gap-5 sm:gap-6">
      <header className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-pastel-lavender text-3xl shadow-(--shadow-card)" aria-hidden="true">🛒</span>
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Compras em equipe</p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Convites</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Tudo sobre quem compartilha suas listas com você.</p>
        </div>
      </header>

      {error && <p role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-2xl border border-emerald-100 bg-pastel-mint/60 p-3 text-sm text-emerald-950">{notice}</p>}

      <section className="rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card) transition-shadow duration-200 sm:p-5">
        <div className="mb-1 flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-pastel-peach text-lg" aria-hidden="true">💌</span>
          <h2 className="font-extrabold">Convidar alguém</h2>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">Escolha uma lista e defina o que a pessoa poderá fazer.</p>
        {manageableLists.length === 0 ? <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">Você precisa ser dono de uma lista para convidar participantes.</p> : <form onSubmit={invite} className="flex flex-col gap-3" aria-busy={creating}>
          <label className="text-sm font-bold">Lista<select disabled={creating} value={listId || manageableLists[0]?.id || ""} onChange={(event) => setListId(event.target.value)} className="mt-1.5 w-full rounded-xl border border-border bg-white p-3 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60">{manageableLists.map((list) => <option key={list.id} value={list.id}>{list.emoji} {list.name}</option>)}</select></label>
          <label className="text-sm font-bold">E-mail<input type="email" required placeholder="email@exemplo.com" value={email} disabled={creating} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-border p-3 font-normal outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"/></label>
          <label className="text-sm font-bold">Permissão<select disabled={creating} value={role} onChange={(event) => setRole(event.target.value as "editor" | "viewer")} className="mt-1.5 w-full rounded-xl border border-border bg-white p-3 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"><option value="editor">Editor — pode editar itens e categorias</option><option value="viewer">Leitor — somente visualizar</option></select></label>
          <button type="submit" disabled={creating || !email.trim() || !listId && manageableLists.length === 0} className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-extrabold transition duration-200 hover:-translate-y-0.5 hover:shadow-(--shadow-card) disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit sm:min-w-44">
            {creating && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
            {creating ? "Enviando convite..." : "Criar convite"}
          </button>
        </form>}
      </section>

      <section className="min-w-0 rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card) sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-extrabold">Seus convites</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Acompanhe os compartilhamentos em um só lugar.</p>
          </div>
          <label className="flex items-center gap-2 self-start text-sm font-semibold text-muted-foreground sm:self-auto">
            <span>Período</span>
            <select aria-label="Período dos convites" value={dateFilter} onChange={(event) => changeDateFilter(event.target.value as DateFilter)} className="rounded-xl border border-border bg-white px-3 py-2 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20">
              <option value="15">Últimos 15 dias</option>
              <option value="all">Todos</option>
            </select>
          </label>
        </div>

        <div role="tablist" aria-label="Tipo de convite" className="mt-4 grid grid-cols-2 rounded-2xl bg-muted p-1">
          <button type="button" role="tab" aria-selected={activeTab === "received"} onClick={() => changeTab("received")} className={`min-h-11 rounded-xl px-3 text-sm font-bold transition-all duration-200 ${activeTab === "received" ? "bg-white text-foreground shadow-(--shadow-card)" : "text-muted-foreground hover:text-foreground"}`}>Recebidos <span className="ml-1 opacity-70">{invitations.filter((entry) => (entry.direction ?? "received") === "received").length}</span></button>
          <button type="button" role="tab" aria-selected={activeTab === "sent"} onClick={() => changeTab("sent")} className={`min-h-11 rounded-xl px-3 text-sm font-bold transition-all duration-200 ${activeTab === "sent" ? "bg-white text-foreground shadow-(--shadow-card)" : "text-muted-foreground hover:text-foreground"}`}>Enviados <span className="ml-1 opacity-70">{invitations.filter((entry) => entry.direction === "sent").length}</span></button>
        </div>

        {paginatedInvitations.length === 0 ? (
          <div className="my-4 rounded-2xl border border-dashed border-border bg-background/70 px-4 py-9 text-center">
            <span className="text-3xl" aria-hidden="true">{activeTab === "received" ? "📭" : "🕊️"}</span>
            <p className="mt-2 font-bold">{activeTab === "received" ? "Nenhum convite recebido" : "Nenhum convite enviado"}</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">{dateFilter === "15" ? "Não há convites neste período. Você pode consultar o histórico completo." : "Quando houver movimentações, elas aparecerão aqui."}</p>
            {dateFilter === "15" && invitations.some((entry) => (entry.direction ?? "received") === activeTab) && <button type="button" onClick={() => changeDateFilter("all")} className="mt-3 rounded-full px-4 py-2 text-sm font-extrabold text-foreground underline decoration-primary decoration-2 underline-offset-4">Ver todos os convites</button>}
          </div>
        ) : (
          <>
            <ul className="mt-4 space-y-3" aria-live="polite">
              {paginatedInvitations.map((invite) => {
                const pending = responding.includes(invite.id);
                const status = invitationStatus(invite.status);
                const list = lists.find((entry) => entry.id === invite.listId);
                const listName = invite.listName ?? list?.name ?? "Lista compartilhada";
                const listEmoji = invite.listEmoji ?? list?.emoji ?? "🛒";
                return <li key={invite.id} className="group rounded-2xl border border-border/80 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-(--shadow-card) sm:p-4" aria-busy={pending}>
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-pastel-lavender text-2xl" aria-hidden="true">{listEmoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 break-words font-extrabold">{listName}</h3>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
                      </div>
                      <p className="mt-1 break-all text-sm text-muted-foreground">{activeTab === "received" ? <>Enviado por <strong className="break-words text-foreground">{invite.inviterName ?? invite.inviterEmail ?? "Participante"}</strong>{invite.inviterEmail && invite.inviterName ? <span> · {invite.inviterEmail}</span> : null}</> : <>Enviado para <strong className="text-foreground">{invite.email}</strong></>}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className={`rounded-full px-2.5 py-1 font-bold ${invite.role === "viewer" ? "bg-pastel-blue text-blue-900" : "bg-pastel-mint text-emerald-900"}`}>{invite.role === "viewer" ? "◉ Leitor · somente visualização" : "✎ Editor · pode editar"}</span>
                        <span className="text-muted-foreground">{formatDate(invite.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  {invite.status === "pending" && <div className="mt-3 flex flex-wrap gap-2 border-t border-border/70 pt-3">
                    {activeTab === "sent" ? <button type="button" disabled={pending || !invite.token} onClick={() => void copyInviteLink(invite.id, invite.token)} className="min-h-10 rounded-full bg-muted px-4 py-2 text-sm font-bold transition hover:bg-pastel-lavender disabled:opacity-50">Copiar link</button> : <><button type="button" disabled={pending} onClick={() => void respond(invite.id, "accept")} className="flex min-h-10 items-center gap-2 rounded-full bg-pastel-mint px-4 py-2 text-sm font-extrabold transition hover:brightness-95 disabled:opacity-50">{pending && <span aria-hidden="true" className="size-3 animate-spin rounded-full border-2 border-current border-r-transparent" />}Aceitar convite</button><button type="button" disabled={pending} onClick={() => void respond(invite.id, "decline")} className="min-h-10 rounded-full px-4 py-2 text-sm font-bold text-muted-foreground transition hover:bg-muted disabled:opacity-50">Recusar</button></>}
                  </div>}
                </li>;
              })}
            </ul>
            {visibleInvitations.length > PAGE_SIZE && <nav aria-label="Paginação dos convites" className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, visibleInvitations.length)} de {visibleInvitations.length}</p>
              <div className="flex items-center gap-2">
                <button type="button" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))} className="min-h-10 rounded-full border border-border px-4 text-sm font-bold transition hover:bg-muted disabled:opacity-40">Anterior</button>
                <span className="min-w-12 text-center text-xs font-bold text-muted-foreground">{page + 1}/{pageCount}</span>
                <button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))} className="min-h-10 rounded-full border border-border px-4 text-sm font-bold transition hover:bg-muted disabled:opacity-40">Próxima</button>
              </div>
            </nav>}
          </>
        )}
      </section>
    </main>
  );
}
