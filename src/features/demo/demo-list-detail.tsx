"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuthUser } from "@/features/auth/components/auth-gate";
import { EmojiPicker } from "@/shared/ui/emoji-picker";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { useDemo } from "./demo-provider";

export function DemoListDetail({ listId }: { listId: string }) {
  const router = useRouter();
  const authUser = useAuthUser();
  const { lists, loading, createCategory, createItem, toggleItem, deleteItem, deleteCategory, updateList, updateMemberRole, removeMember } = useDemo();
  const list = lists.find((entry) => entry.id === listId);
  const [categoryName, setCategoryName] = useState("");
  const [categoryEmoji, setCategoryEmoji] = useState("✨");
  const [newItem, setNewItem] = useState<Record<string, string>>({});
  const [itemEmoji, setItemEmoji] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<Record<string, string>>({});
  const [dialogAction, setDialogAction] = useState<{ type: "delete-item"; categoryId: string; itemId: string; label: string } | { type: "delete-category"; categoryId: string; label: string } | { type: "remove-member"; memberId: string; label: string } | { type: "rename-list" } | { type: "clear-purchased" } | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [actionPending, setActionPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingOperations, setPendingOperations] = useState<string[]>([]);
  const pendingOperationsRef = useRef(new Set<string>());

  async function runOperation(key: string, operation: () => Promise<void>) {
    if (pendingOperationsRef.current.has(key)) return false;
    pendingOperationsRef.current.add(key);
    setPendingOperations((current) => [...current, key]);
    setActionError(null);
    try {
      await operation();
      return true;
    } catch {
      setActionError("Não foi possível concluir a operação. Verifique sua conexão e tente novamente.");
      return false;
    } finally {
      pendingOperationsRef.current.delete(key);
      setPendingOperations((current) => current.filter((entry) => entry !== key));
    }
  }

  if (!list && loading) {
    return (
      <main role="status" className="flex min-h-64 flex-col gap-4" aria-label="Carregando lista">
        <div className="h-8 w-2/3 animate-pulse rounded-xl bg-muted" />
        <div className="h-36 animate-pulse rounded-3xl bg-muted" />
        <div className="h-36 animate-pulse rounded-3xl bg-muted" />
      </main>
    );
  }

  if (!list) {
    return <main className="py-10 text-center"><p className="text-4xl">🧭</p><h1 className="mt-3 text-2xl font-bold">Lista não encontrada ou sem acesso</h1><p className="mt-2 text-sm text-muted-foreground">Confirme se você aceitou o convite com a conta Google correta.</p><Link href="/lists" className="mt-3 inline-block min-h-11 rounded-full bg-primary px-5 py-3 font-bold">Voltar às listas</Link></main>;
  }

  const currentList = list;
  const currentUid = authUser?.uid ?? "local-demo-user";
  const currentRole = currentList.members?.find((member) => member.id === currentUid)?.role;
  const canWrite = currentRole === "owner" || currentRole === "editor";
  const isOwner = currentRole === "owner";
  const allItems = currentList.categories.flatMap((category) => category.items);
  const checkedItems = currentList.categories.flatMap((category) => category.items.filter((item) => item.checked).map((item) => ({ categoryId: category.id, itemId: item.id })));
  const checked = checkedItems.length;

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryName.trim()) return;
    const created = await runOperation("create-category", () =>
      createCategory(currentList.id, categoryName.trim(), categoryEmoji),
    );
    if (created) {
      setCategoryName("");
      setCategoryEmoji("✨");
    }
  }

  async function addItem(event: FormEvent<HTMLFormElement>, categoryId: string) {
    event.preventDefault();
    const name = newItem[categoryId]?.trim();
    if (!name) return;
    const created = await runOperation("create-item-" + categoryId, () =>
      createItem(currentList.id, categoryId, name, itemEmoji[categoryId] || "🛍️", Math.max(1, Number(quantity[categoryId] || 1))),
    );
    if (created) {
      setNewItem((state) => ({ ...state, [categoryId]: "" }));
      setQuantity((state) => ({ ...state, [categoryId]: "1" }));
    }
  }

  return (
    <main className="flex min-w-0 flex-col gap-4 sm:gap-5">
      <div>
        <Link href="/lists" className="text-sm text-muted-foreground hover:underline">← Minhas listas</Link>
        <div className="mt-3 flex min-w-0 items-center gap-3">
          <span className="shrink-0 text-4xl sm:text-5xl">{currentList.emoji}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-2xl font-extrabold sm:text-3xl">{currentList.name}</h1>
              {isOwner && <button onClick={() => { setRenameValue(currentList.name); setActionError(null); setDialogAction({ type: "rename-list" }); }} aria-label="Renomear lista" className="min-h-10 shrink-0 rounded-full px-3 text-xs text-muted-foreground underline">Renomear</button>}
            </div>
            <p className="text-sm text-muted-foreground">{checked} de {allItems.length} itens concluídos</p>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: allItems.length ? `${checked / allItems.length * 100}%` : "0%" }} /></div>
        {canWrite && checked > 0 && (
          <button
            type="button"
            onClick={() => { setActionError(null); setDialogAction({ type: "clear-purchased" }); }}
            className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-bold text-muted-foreground shadow-sm transition hover:border-primary/40 hover:bg-pastel-lavender hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            🧹 Limpar comprados ({checked})
          </button>
        )}
      </div>

      {actionError && !dialogAction && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}

      {isOwner && (
        <section className="min-w-0 rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card) sm:p-5">
          <h2 className="mb-3 font-extrabold">Pessoas nesta lista 👥</h2>
          <ul className="space-y-2">
            {(currentList.members ?? []).map((member) => (
              <li key={member.id} className="flex min-w-0 flex-col gap-3 rounded-xl bg-muted p-3 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-semibold">{member.name}</p><p className="text-xs text-muted-foreground">{member.email}</p></div>
                {member.role === "owner" ? <span className="rounded-full bg-pastel-yellow px-3 py-1 text-xs font-bold">Dono</span> : (
                  <div className="flex flex-wrap items-center gap-2">
                    <select aria-label={`Permissão de ${member.name}`} value={member.role} disabled={pendingOperations.includes("member-role-" + member.id)} onChange={(event) => void runOperation("member-role-" + member.id, () => updateMemberRole(currentList.id, member.id, event.target.value as "editor" | "viewer"))} className="rounded-full border border-border bg-white px-2 py-1 text-xs disabled:opacity-50"><option value="editor">Editor</option><option value="viewer">Leitor</option></select>
                    <button onClick={() => { setActionError(null); setDialogAction({ type: "remove-member", memberId: member.id, label: member.name }); }} className="min-h-10 rounded-full px-3 text-xs font-semibold text-red-700 underline">Remover</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Convide pessoas pela aba Convites.</p>
        </section>
      )}

      {currentList.categories.map((category) => (
        <section key={category.id} className="min-w-0 rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card) sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-lg font-extrabold">{category.emoji} {category.name}</h2>{canWrite && <button onClick={() => { setActionError(null); setDialogAction({ type: "delete-category", categoryId: category.id, label: category.name }); }} aria-label={`Excluir categoria ${category.name}`} className="text-xs text-muted-foreground underline">Excluir</button>}</div>
          {category.items.length === 0 && <p className="pb-3 text-sm text-muted-foreground">Nenhum item por aqui ainda.</p>}
          <ul className="divide-y divide-border">
            {category.items.map((item) => (
              <li key={item.id} aria-busy={pendingOperations.includes("toggle-" + item.id)} className="flex min-w-0 items-center gap-2 py-3 sm:gap-3">
                <input type="checkbox" checked={item.checked} disabled={!canWrite || pendingOperations.includes("toggle-" + item.id)} onChange={() => void runOperation("toggle-" + item.id, () => toggleItem(currentList.id, category.id, item.id))} aria-label={`Marcar ${item.name} como comprado`} className="size-5 accent-purple-500 disabled:opacity-50" />
                {pendingOperations.includes("toggle-" + item.id) && <span role="status" aria-label="Salvando alteração" className="size-3 animate-spin rounded-full border-2 border-primary border-r-transparent" />}
                <span className={`text-xl ${item.checked ? "opacity-50" : ""}`}>{item.emoji}</span>
                <span className={`min-w-0 flex-1 ${item.checked ? "text-muted-foreground line-through" : "font-semibold"}`}>{item.name}<span className="ml-2 text-xs text-muted-foreground">× {item.quantity}</span></span>
                {canWrite && <button type="button" onClick={() => { setActionError(null); setDialogAction({ type: "delete-item", categoryId: category.id, itemId: item.id, label: item.name }); }} aria-label={`Excluir ${item.name}`} className="grid size-11 shrink-0 place-items-center rounded-xl text-xl text-muted-foreground transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">×</button>}
              </li>
            ))}
          </ul>
          {canWrite && (
            <form onSubmit={(event) => addItem(event, category.id)} className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_4rem_auto] gap-2">
              <EmojiPicker label={`Emoji do item em ${category.name}`} value={itemEmoji[category.id] ?? "🛍️"} onChange={(emoji) => setItemEmoji((state) => ({ ...state, [category.id]: emoji }))} />
              <input aria-label={`Novo item em ${category.name}`} placeholder="Adicionar item..." value={newItem[category.id] ?? ""} disabled={pendingOperations.includes("create-item-" + category.id)} onChange={(event) => setNewItem((state) => ({ ...state, [category.id]: event.target.value }))} className="min-w-0 flex-1 rounded-xl border border-border px-3 py-2 disabled:opacity-60" />
              <input aria-label={`Quantidade em ${category.name}`} type="number" min="1" max="999" value={quantity[category.id] ?? "1"} onChange={(event) => setQuantity((state) => ({ ...state, [category.id]: event.target.value }))} className="min-h-11 w-16 rounded-xl border border-border px-2" />
              <button disabled={pendingOperations.includes("create-item-" + category.id) || !newItem[category.id]?.trim()} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 font-bold disabled:opacity-50">{pendingOperations.includes("create-item-" + category.id) ? <span aria-label="Adicionando item" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> : "+"}</button>
            </form>
          )}
        </section>
      ))}

      {canWrite && (
        <form onSubmit={addCategory} className="rounded-3xl border border-dashed border-border bg-white/70 p-4 sm:p-5">
          <h2 className="mb-3 font-bold">＋ Nova categoria</h2>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2">
            <EmojiPicker label="Emoji da categoria" value={categoryEmoji} onChange={setCategoryEmoji} />
            <input aria-label="Nome da categoria" placeholder="Ex.: Padaria" value={categoryName} disabled={pendingOperations.includes("create-category")} onChange={(event) => setCategoryName(event.target.value)} className="min-w-0 rounded-xl border border-border p-3 disabled:opacity-60" />
            <button disabled={pendingOperations.includes("create-category") || !categoryName.trim()} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-bold disabled:opacity-50">{pendingOperations.includes("create-category") ? "Adicionando..." : "Adicionar"}</button>
          </div>
        </form>
      )}
      <button onClick={() => router.push("/lists")} className="min-h-11 self-start text-sm font-semibold text-muted-foreground underline">Voltar às listas</button>
      <ConfirmDialog
        open={Boolean(dialogAction)}
        title={dialogAction?.type === "rename-list" ? "Renomear lista" : dialogAction?.type === "clear-purchased" ? "Limpar itens comprados?" : dialogAction?.type === "delete-category" ? "Excluir categoria?" : dialogAction?.type === "remove-member" ? "Remover participante?" : "Excluir item?"}
        description={dialogAction?.type === "rename-list" ? "Escolha um nome fácil de reconhecer para esta lista." : dialogAction?.type === "clear-purchased" ? `${checked} ${checked === 1 ? "item comprado será removido" : "itens comprados serão removidos"}. Os itens que ainda faltam comprar serão mantidos.` : dialogAction?.type === "delete-category" ? `A categoria “${dialogAction.label}” e todos os itens dentro dela serão excluídos.` : dialogAction?.type === "remove-member" ? `${dialogAction.label} perderá acesso a esta lista compartilhada.` : dialogAction ? `O item “${dialogAction.label}” será removido da lista.` : ""}
        confirmLabel={dialogAction?.type === "rename-list" ? "Salvar nome" : dialogAction?.type === "clear-purchased" ? "Limpar itens comprados" : dialogAction?.type === "remove-member" ? "Remover pessoa" : dialogAction?.type === "delete-category" ? "Excluir categoria" : "Excluir item"}
        destructive={dialogAction?.type !== "rename-list"}
        pending={actionPending}
        onClose={() => { if (!actionPending) setDialogAction(null); }}
        onConfirm={async () => {
          if (!dialogAction || actionPending) return;
          setActionPending(true);
          setActionError(null);
          try {
            if (dialogAction.type === "delete-item") await deleteItem(currentList.id, dialogAction.categoryId, dialogAction.itemId);
            else if (dialogAction.type === "clear-purchased") await Promise.all(checkedItems.map(({ categoryId, itemId }) => deleteItem(currentList.id, categoryId, itemId)));
            else if (dialogAction.type === "delete-category") await deleteCategory(currentList.id, dialogAction.categoryId);
            else if (dialogAction.type === "remove-member") await removeMember(currentList.id, dialogAction.memberId);
            else if (renameValue.trim()) await updateList(currentList.id, renameValue.trim());
            setDialogAction(null);
          } catch {
            setActionError("Não foi possível concluir a ação. Verifique sua conexão e tente novamente.");
          } finally {
            setActionPending(false);
          }
        }}
      >
        {dialogAction?.type === "rename-list" && <input autoFocus aria-label="Nome da lista" value={renameValue} onChange={(event) => setRenameValue(event.target.value)} maxLength={60} className="min-h-12 w-full rounded-xl border border-border px-3" />}
        {actionError && <p role="alert" className="mt-3 text-sm text-red-700">{actionError}</p>}
      </ConfirmDialog>
    </main>
  );
}
