"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type DemoItem = { id: string; name: string; emoji: string; quantity: number; checked: boolean };
export type DemoCategory = { id: string; name: string; emoji: string; items: DemoItem[] };
export type DemoList = { id: string; name: string; emoji: string; color: string; categories: DemoCategory[]; updatedAt: string };
type DemoState = { lists: DemoList[] };
type DemoContextValue = DemoState & {
  createList: (name: string, emoji: string, color: string) => string;
  deleteList: (id: string) => void;
  createCategory: (listId: string, name: string, emoji: string) => void;
  deleteCategory: (listId: string, categoryId: string) => void;
  createItem: (listId: string, categoryId: string, name: string, emoji: string, quantity: number) => void;
  toggleItem: (listId: string, categoryId: string, itemId: string) => void;
  deleteItem: (listId: string, categoryId: string, itemId: string) => void;
  updateList: (id: string, name: string) => void;
};

const STORAGE_KEY = "to-buy-demo-v1";
const seed: DemoState = { lists: [
  { id: "mercado", name: "Mercado da semana", emoji: "🛒", color: "mint", updatedAt: new Date().toISOString(), categories: [
    { id: "hortifruti", name: "Hortifruti", emoji: "🥑", items: [{ id: "i1", name: "Abacate", emoji: "🥑", quantity: 2, checked: false }, { id: "i2", name: "Banana", emoji: "🍌", quantity: 6, checked: true }] },
    { id: "limpeza", name: "Limpeza", emoji: "🧼", items: [{ id: "i3", name: "Detergente", emoji: "🧴", quantity: 1, checked: false }] }
  ] },
  { id: "casa", name: "Coisinhas para casa", emoji: "🏡", color: "lavender", updatedAt: new Date().toISOString(), categories: [
    { id: "geral", name: "Geral", emoji: "✨", items: [{ id: "i4", name: "Lâmpada LED", emoji: "💡", quantity: 2, checked: false }] }
  ] }
] };

const DemoContext = createContext<DemoContextValue | null>(null);
const makeId = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(seed);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setState(JSON.parse(saved) as DemoState);
    } catch { /* Start with sample data if local storage is unavailable. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const value = useMemo<DemoContextValue>(() => ({
    ...state,
    createList: (name, emoji, color) => {
      const id = makeId();
      setState((s) => ({ lists: [{ id, name, emoji, color, updatedAt: new Date().toISOString(), categories: [{ id: makeId(), name: "Geral", emoji: "✨", items: [] }] }, ...s.lists] }));
      return id;
    },
    deleteList: (id) => setState((s) => ({ lists: s.lists.filter((list) => list.id !== id) })),
    createCategory: (listId, name, emoji) => setState((s) => ({ lists: s.lists.map((list) => list.id === listId ? { ...list, categories: [...list.categories, { id: makeId(), name, emoji, items: [] }] } : list) })),
    deleteCategory: (listId, categoryId) => setState((s) => ({ lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.filter((category) => category.id !== categoryId) } : list) })),
    createItem: (listId, categoryId, name, emoji, quantity) => setState((s) => ({ lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: [...category.items, { id: makeId(), name, emoji, quantity, checked: false }] } : category) } : list) })),
    toggleItem: (listId, categoryId, itemId) => setState((s) => ({ lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: category.items.map((item) => item.id === itemId ? { ...item, checked: !item.checked } : item) } : category) } : list) })),
    deleteItem: (listId, categoryId, itemId) => setState((s) => ({ lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: category.items.filter((item) => item.id !== itemId) } : category) } : list) })),
    updateList: (id, name) => setState((s) => ({ lists: s.lists.map((list) => list.id === id ? { ...list, name } : list) })),
  }), [state]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}
