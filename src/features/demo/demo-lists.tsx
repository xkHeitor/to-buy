"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useDemo } from "./demo-provider";
import { useAuthUser } from "@/features/auth/components/auth-gate";
import { EmojiPicker } from "@/shared/ui/emoji-picker";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

const colors = [
  { id: "mint", label: "Menta", cssColor: "var(--pastel-mint)" },
  { id: "pink", label: "Rosa", cssColor: "var(--pastel-pink)" },
  { id: "lavender", label: "Lavanda", cssColor: "var(--pastel-lavender)" },
  { id: "yellow", label: "Amarelo", cssColor: "var(--pastel-yellow)" },
  { id: "peach", label: "Pêssego", cssColor: "var(--pastel-peach)" },
  { id: "coral", label: "Coral", cssColor: "var(--pastel-coral)" },
  { id: "blue", label: "Azul", cssColor: "var(--pastel-blue)" },
  { id: "sky", label: "Céu", cssColor: "var(--pastel-sky)" },
  { id: "green", label: "Verde", cssColor: "var(--pastel-green)" },
  { id: "teal", label: "Turquesa", cssColor: "var(--pastel-teal)" },
  { id: "lilac", label: "Lilás", cssColor: "var(--pastel-lilac)" },
  { id: "gray", label: "Cinza", cssColor: "var(--pastel-gray)" },
];

export function DemoLists() {
  const { lists, createList, deleteList, loading } = useDemo();
  const user = useAuthUser();
  const currentUid = user?.uid ?? "local-demo-user";
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🛒");
  const [color, setColor] = useState("mint");
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await createList(trimmedName, emoji, color);
      setName("");
      setEmoji("🛒");
      setColor("mint");
      setCreating(false);
    } catch {
      setError("Não foi possível criar a lista. Confira sua conexão e as regras do Firestore.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-w-0 flex-col gap-5 sm:gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Tudo organizado, sem papelzinho 💛</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Minhas listas</h1>
        </div>
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setError(null);
            setCreating((current) => !current);
          }}
          className="min-h-11 shrink-0 rounded-full bg-primary px-4 py-3 text-sm font-bold shadow-(--shadow-card) disabled:opacity-50 sm:text-base"
        >
          + Nova lista
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {creating && (
        <form onSubmit={submit} className="rounded-(--radius-card) border border-border bg-white p-5 shadow-(--shadow-card)" aria-busy={submitting}>
          <h2 className="mb-3 text-lg font-bold">Criar uma lista</h2>
          <div className="flex gap-2">
            <EmojiPicker label="Emoji da lista" value={emoji} onChange={setEmoji} />
            <input
              autoFocus
              aria-label="Nome da lista"
              placeholder="Ex.: Compras do mês"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-border p-3"
              maxLength={60}
              required
              disabled={submitting}
            />
          </div>

          <fieldset className="mt-4" disabled={submitting}>
            <legend className="mb-2 text-sm font-semibold">Escolha uma cor</legend>
            <div role="radiogroup" aria-label="Cor da lista" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {colors.map((item) => {
                const selected = color === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-label={`Cor ${item.label}`}
                    aria-checked={selected}
                    onClick={() => setColor(item.id)}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 ${selected ? "border-foreground bg-muted font-bold ring-2 ring-primary" : "border-border hover:border-foreground/40"}`}
                  >
                    <span aria-hidden="true" className="size-5 shrink-0 rounded-full border border-black/10" style={{ backgroundColor: item.cssColor }} />
                    {item.label}
                    {selected && <span aria-hidden="true" className="ml-auto">✓</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setCreating(false)}
              className="rounded-full px-4 py-2 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 font-bold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />}
              {submitting ? "Criando..." : "Criar lista"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-40 animate-pulse rounded-3xl bg-muted" />
          <div className="h-40 animate-pulse rounded-3xl bg-muted" />
        </div>
      ) : lists.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border p-10 text-center">
          <p className="text-4xl">🧺</p>
          <h2 className="mt-2 text-xl font-bold">Sua próxima lista começa aqui</h2>
          <p className="text-muted-foreground">Crie uma lista para organizar suas compras.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {lists.map((list) => {
            const total = list.categories.reduce((sum, category) => sum + category.items.length, 0);
            const done = list.categories.reduce(
              (sum, category) => sum + category.items.filter((item) => item.checked).length,
              0,
            );
            const listColor = colors.find((item) => item.id === list.color)?.cssColor;
            return (
              <article
                key={list.id}
                className="rounded-3xl border border-border p-5 shadow-(--shadow-card)"
                style={listColor ? { backgroundColor: listColor } : undefined}
              >
                <Link href={`/lists/${list.id}`} className="block">
                  <div className="text-4xl">{list.emoji}</div>
                  <h2 className="mt-2 text-xl font-extrabold">{list.name}</h2>
                  <p className="mt-1 text-sm text-foreground/70">
                    {list.categories.length} categorias · {done}/{total} itens comprados
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {list.categories.slice(0, 3).map((category) => (
                      <span key={category.id} className="rounded-full bg-white/70 px-2 py-1 text-xs">
                        {category.emoji} {category.name}
                      </span>
                    ))}
                  </div>
                </Link>
                <div className="mt-4 flex justify-end">
                  {list.members?.some((member) => member.id === currentUid && member.role === "owner") && (
                    <button
                      type="button"
                      onClick={() => { setDeleteError(null); setDeleteTarget({ id: list.id, name: list.name }); }}
                      className="min-h-11 w-full rounded-full bg-white/80 px-4 text-sm font-bold text-red-700 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 sm:w-auto"
                    >
                      Excluir lista
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir esta lista?"
        description={deleteTarget ? `A lista “${deleteTarget.name}” e seus itens, categorias e convites associados serão removidos. Essa ação não pode ser desfeita.` : ""}
        confirmLabel="Excluir lista"
        confirmationPhrase={deleteTarget?.name}
        confirmationHint="Para confirmar, digite exatamente o nome da lista:"
        destructive
        pending={deleting}
        onClose={() => { if (!deleting) { setDeleteTarget(null); setDeleteError(null); } }}
        onConfirm={async () => {
          if (!deleteTarget || deleting) return;
          setDeleting(true);
          setError(null);
          try {
            await deleteList(deleteTarget.id);
            setDeleteTarget(null);
          } catch {
            setDeleteError("Não foi possível excluir a lista. Ela continua disponível. Verifique sua conexão e tente novamente.");
          } finally {
            setDeleting(false);
          }
        }}
      >
        {deleteError && (
          <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700">
            {deleteError}
          </p>
        )}
      </ConfirmDialog>

      {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
        <p className="text-center text-xs text-muted-foreground">
          Modo local de demonstração · os dados ficam salvos neste navegador.
        </p>
      )}
    </main>
  );
}
