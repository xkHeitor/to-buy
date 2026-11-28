"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useDemo } from "./demo-provider";

const colors = [{ id: "mint", label: "Menta", className: "bg-pastel-mint" }, { id: "pink", label: "Rosa", className: "bg-pastel-pink" }, { id: "lavender", label: "Lavanda", className: "bg-pastel-lavender" }, { id: "yellow", label: "Amarelo", className: "bg-pastel-yellow" }];

export function DemoLists() {
  const { lists, createList, deleteList } = useDemo();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🛒");
  const [color, setColor] = useState("mint");
  const [creating, setCreating] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    createList(name.trim(), emoji, color);
    setName(""); setCreating(false);
  }
  return <main className="flex flex-col gap-6">
    <div className="flex items-center justify-between gap-3">
      <div><p className="text-sm text-muted-foreground">Tudo organizado, sem papelzinho 💛</p><h1 className="text-3xl font-extrabold">Minhas listas</h1></div>
      <button onClick={() => setCreating(!creating)} className="rounded-full bg-primary px-4 py-3 font-bold shadow-(--shadow-card)">+ Nova lista</button>
    </div>
    {creating && <form onSubmit={submit} className="rounded-(--radius-card) border border-border bg-white p-5 shadow-(--shadow-card)">
      <h2 className="mb-3 text-lg font-bold">Criar uma lista</h2>
      <div className="flex gap-2"><input aria-label="Emoji da lista" value={emoji} onChange={(e) => setEmoji(e.target.value)} className="w-16 rounded-xl border border-border p-3 text-center" maxLength={4}/><input autoFocus aria-label="Nome da lista" placeholder="Ex.: Compras do mês" value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-border p-3" maxLength={60}/></div>
      <div className="mt-3 flex flex-wrap gap-2">{colors.map((item) => <button key={item.id} type="button" onClick={() => setColor(item.id)} aria-pressed={color === item.id} className={`rounded-full px-3 py-2 text-sm ${item.className} ${color === item.id ? "ring-2 ring-foreground" : ""}`}>{item.label}</button>)}</div>
      <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setCreating(false)} className="rounded-full px-4 py-2">Cancelar</button><button className="rounded-full bg-primary px-5 py-2 font-bold">Criar lista</button></div>
    </form>}
    {lists.length === 0 ? <div className="rounded-3xl border border-dashed border-border p-10 text-center"><p className="text-4xl">🧺</p><h2 className="mt-2 text-xl font-bold">Sua próxima lista começa aqui</h2><p className="text-muted-foreground">Crie uma lista para organizar suas compras.</p></div> : <div className="grid gap-3 sm:grid-cols-2">{lists.map((list) => {
      const total = list.categories.reduce((sum, category) => sum + category.items.length, 0);
      const done = list.categories.reduce((sum, category) => sum + category.items.filter((item) => item.checked).length, 0);
      return <article key={list.id} className={`rounded-3xl border border-border p-5 shadow-(--shadow-card) ${colors.find((c) => c.id === list.color)?.className ?? "bg-white"}`}>
        <Link href={`/lists/${list.id}`} className="block"><div className="text-4xl">{list.emoji}</div><h2 className="mt-2 text-xl font-extrabold">{list.name}</h2><p className="mt-1 text-sm text-foreground/70">{list.categories.length} categorias · {done}/{total} itens comprados</p><div className="mt-3 flex flex-wrap gap-1">{list.categories.slice(0, 3).map((category) => <span key={category.id} className="rounded-full bg-white/70 px-2 py-1 text-xs">{category.emoji} {category.name}</span>)}</div></Link>
        <div className="mt-4 flex justify-end"><button onClick={() => { if (confirm(`Excluir a lista “${list.name}”?`)) deleteList(list.id); }} className="text-xs text-foreground/60 underline">Excluir lista</button></div>
      </article>;
    })}</div>}
    <p className="text-center text-xs text-muted-foreground">Modo local de demonstração · os dados ficam salvos neste navegador.</p>
  </main>;
}
