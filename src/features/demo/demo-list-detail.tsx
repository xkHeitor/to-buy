"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuthUser } from "@/features/auth/components/auth-gate";
import { EmojiPicker } from "@/shared/ui/emoji-picker";
import { useDemo } from "./demo-provider";

export function DemoListDetail() {
  const { listId } = useParams<{ listId: string }>();
  const router = useRouter();
  const authUser = useAuthUser();
  const { lists, createCategory, createItem, toggleItem, deleteItem, deleteCategory, updateList, updateMemberRole, removeMember } = useDemo();
  const list = lists.find((entry) => entry.id === listId);
  const [categoryName, setCategoryName] = useState("");
  const [categoryEmoji, setCategoryEmoji] = useState("✨");
  const [newItem, setNewItem] = useState<Record<string, string>>({});
  const [itemEmoji, setItemEmoji] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<Record<string, string>>({});

  if (!list) {
    return <main className="py-10 text-center"><p className="text-4xl">🧭</p><h1 className="mt-3 text-2xl font-bold">Lista não encontrada</h1><Link href="/lists" className="mt-3 inline-block underline">Voltar às listas</Link></main>;
  }

  const currentList = list;
  const currentUid = authUser?.uid ?? "local-demo-user";
  const currentRole = currentList.members?.find((member) => member.id === currentUid)?.role;
  const canWrite = currentRole === "owner" || currentRole === "editor";
  const isOwner = currentRole === "owner";
  const allItems = currentList.categories.flatMap((category) => category.items);
  const checked = allItems.filter((item) => item.checked).length;

  function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryName.trim()) return;
    void createCategory(currentList.id, categoryName.trim(), categoryEmoji);
    setCategoryName("");
    setCategoryEmoji("✨");
  }

  function addItem(event: FormEvent<HTMLFormElement>, categoryId: string) {
    event.preventDefault();
    const name = newItem[categoryId]?.trim();
    if (!name) return;
    void createItem(currentList.id, categoryId, name, itemEmoji[categoryId] || "🛍️", Math.max(1, Number(quantity[categoryId] || 1)));
    setNewItem((state) => ({ ...state, [categoryId]: "" }));
    setQuantity((state) => ({ ...state, [categoryId]: "1" }));
  }

  return (
    <main className="flex flex-col gap-5">
      <div>
        <Link href="/lists" className="text-sm text-muted-foreground hover:underline">← Minhas listas</Link>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-5xl">{currentList.emoji}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-extrabold">{currentList.name}</h1>
              {isOwner && <button onClick={() => { const next = prompt("Novo nome da lista", currentList.name); if (next?.trim()) void updateList(currentList.id, next.trim()); }} aria-label="Renomear lista" className="text-xs text-muted-foreground underline">Renomear</button>}
            </div>
            <p className="text-sm text-muted-foreground">{checked} de {allItems.length} itens concluídos</p>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: allItems.length ? `${checked / allItems.length * 100}%` : "0%" }} /></div>
      </div>

      {isOwner && (
        <section className="rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card)">
          <h2 className="mb-3 font-extrabold">Pessoas nesta lista 👥</h2>
          <ul className="space-y-2">
            {(currentList.members ?? []).map((member) => (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted p-3">
                <div><p className="font-semibold">{member.name}</p><p className="text-xs text-muted-foreground">{member.email}</p></div>
                {member.role === "owner" ? <span className="rounded-full bg-pastel-yellow px-3 py-1 text-xs font-bold">Dono</span> : (
                  <div className="flex items-center gap-2">
                    <select aria-label={`Permissão de ${member.name}`} value={member.role} onChange={(event) => void updateMemberRole(currentList.id, member.id, event.target.value as "editor" | "viewer")} className="rounded-full border border-border bg-white px-2 py-1 text-xs"><option value="editor">Editor</option><option value="viewer">Leitor</option></select>
                    <button onClick={() => { if (confirm(`Remover ${member.name} da lista?`)) void removeMember(currentList.id, member.id); }} className="text-xs text-red-700 underline">Remover</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Convide pessoas pela aba Convites.</p>
        </section>
      )}

      {currentList.categories.map((category) => (
        <section key={category.id} className="rounded-3xl border border-border bg-white p-4 shadow-(--shadow-card)">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-extrabold">{category.emoji} {category.name}</h2>{canWrite && <button onClick={() => { if (confirm("Excluir esta categoria e seus itens?")) void deleteCategory(currentList.id, category.id); }} aria-label={`Excluir categoria ${category.name}`} className="text-xs text-muted-foreground underline">Excluir</button>}</div>
          {category.items.length === 0 && <p className="pb-3 text-sm text-muted-foreground">Nenhum item por aqui ainda.</p>}
          <ul className="divide-y divide-border">
            {category.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <input type="checkbox" checked={item.checked} disabled={!canWrite} onChange={() => void toggleItem(currentList.id, category.id, item.id)} aria-label={`Marcar ${item.name} como comprado`} className="size-5 accent-purple-500 disabled:opacity-50" />
                <span className={`text-xl ${item.checked ? "opacity-50" : ""}`}>{item.emoji}</span>
                <span className={`min-w-0 flex-1 ${item.checked ? "text-muted-foreground line-through" : "font-semibold"}`}>{item.name}<span className="ml-2 text-xs text-muted-foreground">× {item.quantity}</span></span>
                {canWrite && <button onClick={() => void deleteItem(currentList.id, category.id, item.id)} aria-label={`Excluir ${item.name}`} className="px-2 text-muted-foreground">×</button>}
              </li>
            ))}
          </ul>
          {canWrite && (
            <form onSubmit={(event) => addItem(event, category.id)} className="mt-3 flex gap-2">
              <EmojiPicker label={`Emoji do item em ${category.name}`} value={itemEmoji[category.id] ?? "🛍️"} onChange={(emoji) => setItemEmoji((state) => ({ ...state, [category.id]: emoji }))} />
              <input aria-label={`Novo item em ${category.name}`} placeholder="Adicionar item..." value={newItem[category.id] ?? ""} onChange={(event) => setNewItem((state) => ({ ...state, [category.id]: event.target.value }))} className="min-w-0 flex-1 rounded-xl border border-border px-3 py-2" />
              <input aria-label={`Quantidade em ${category.name}`} type="number" min="1" max="999" value={quantity[category.id] ?? "1"} onChange={(event) => setQuantity((state) => ({ ...state, [category.id]: event.target.value }))} className="w-16 rounded-xl border border-border px-2" />
              <button className="rounded-xl bg-primary px-3 font-bold">+</button>
            </form>
          )}
        </section>
      ))}

      {canWrite && (
        <form onSubmit={addCategory} className="rounded-3xl border border-dashed border-border bg-white/70 p-4">
          <h2 className="mb-3 font-bold">＋ Nova categoria</h2>
          <div className="flex gap-2">
            <EmojiPicker label="Emoji da categoria" value={categoryEmoji} onChange={setCategoryEmoji} />
            <input aria-label="Nome da categoria" placeholder="Ex.: Padaria" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-border p-2" />
            <button className="rounded-xl bg-primary px-4 font-bold">Adicionar</button>
          </div>
        </form>
      )}
      <button onClick={() => router.push("/lists")} className="self-start text-sm text-muted-foreground underline">Voltar às listas</button>
    </main>
  );
}
