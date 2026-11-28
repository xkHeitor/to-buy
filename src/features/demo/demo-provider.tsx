"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type DemoItem = { id: string; name: string; emoji: string; quantity: number; checked: boolean };
export type DemoCategory = { id: string; name: string; emoji: string; items: DemoItem[] };
export type DemoMember = { id: string; name: string; email: string; role: "owner" | "editor" | "viewer" };
export type DemoInvitation = { id: string; listId: string; email: string; role: "editor" | "viewer"; status: "pending" | "accepted" | "declined" };
export type DemoList = { id: string; name: string; emoji: string; color: string; categories: DemoCategory[]; members?: DemoMember[]; updatedAt: string };
type DemoState = { lists: DemoList[]; invitations: DemoInvitation[] };
type DemoContextValue = DemoState & {
  createList: (name: string, emoji: string, color: string) => string;
  deleteList: (id: string) => void;
  createCategory: (listId: string, name: string, emoji: string) => void;
  deleteCategory: (listId: string, categoryId: string) => void;
  createItem: (listId: string, categoryId: string, name: string, emoji: string, quantity: number) => void;
  toggleItem: (listId: string, categoryId: string, itemId: string) => void;
  deleteItem: (listId: string, categoryId: string, itemId: string) => void;
  updateList: (id: string, name: string) => void;
  createInvitation: (listId: string, email: string, role: "editor" | "viewer") => void;
  acceptInvitation: (id: string) => void;
  declineInvitation: (id: string) => void;
  updateMemberRole: (listId: string, memberId: string, role: "editor" | "viewer") => void;
  removeMember: (listId: string, memberId: string) => void;
};

const STORAGE_KEY = "to-buy-demo-v1";
const owner = { id: "local-demo-user", name: "Você", email: "demo@to-buy.local", role: "owner" as const };
const seed: DemoState = { invitations: [], lists: [
  { id: "mercado", name: "Mercado da semana", emoji: "🛒", color: "mint", updatedAt: new Date().toISOString(), members: [owner], categories: [
    { id: "hortifruti", name: "Hortifruti", emoji: "🥑", items: [{ id: "i1", name: "Abacate", emoji: "🥑", quantity: 2, checked: false }, { id: "i2", name: "Banana", emoji: "🍌", quantity: 6, checked: true }] },
    { id: "limpeza", name: "Limpeza", emoji: "🧼", items: [{ id: "i3", name: "Detergente", emoji: "🧴", quantity: 1, checked: false }] }
  ] },
  { id: "casa", name: "Coisinhas para casa", emoji: "🏡", color: "lavender", updatedAt: new Date().toISOString(), members: [owner], categories: [
    { id: "geral", name: "Geral", emoji: "✨", items: [{ id: "i4", name: "Lâmpada LED", emoji: "💡", quantity: 2, checked: false }] }
  ] }
] };

const DemoContext = createContext<DemoContextValue | null>(null);
const makeId = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(seed);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    let savedState: DemoState | null = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DemoState>;
        savedState = { lists: parsed.lists ?? seed.lists, invitations: parsed.invitations ?? [] };
      }
    } catch { /* Start with sample data if local storage is unavailable. */ }
    queueMicrotask(() => {
      if (!active) return;
      if (savedState) setState(savedState);
      setReady(true);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const value = useMemo<DemoContextValue>(() => ({
    ...state,
    createList: (name, emoji, color) => {
      const id = makeId();
      setState((s) => ({ ...s, lists: [{ id, name, emoji, color, updatedAt: new Date().toISOString(), members: [owner], categories: [{ id: makeId(), name: "Geral", emoji: "✨", items: [] }] }, ...s.lists] }));
      return id;
    },
    deleteList: (id) => setState((s) => ({ ...s, lists: s.lists.filter((list) => list.id !== id), invitations: s.invitations.filter((invite) => invite.listId !== id) })),
    createCategory: (listId, name, emoji) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: [...list.categories, { id: makeId(), name, emoji, items: [] }] } : list) })),
    deleteCategory: (listId, categoryId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.filter((category) => category.id !== categoryId) } : list) })),
    createItem: (listId, categoryId, name, emoji, quantity) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: [...category.items, { id: makeId(), name, emoji, quantity, checked: false }] } : category) } : list) })),
    toggleItem: (listId, categoryId, itemId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: category.items.map((item) => item.id === itemId ? { ...item, checked: !item.checked } : item) } : category) } : list) })),
    deleteItem: (listId, categoryId, itemId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: category.items.filter((item) => item.id !== itemId) } : category) } : list) })),
    updateList: (id, name) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === id ? { ...list, name } : list) })),
    createInvitation: (listId, email, role) => setState((s) => ({ ...s, invitations: [{ id: makeId(), listId, email, role, status: "pending" }, ...s.invitations] })),
    acceptInvitation: (id) => setState((s) => {
      const invitation = s.invitations.find((entry) => entry.id === id);
      if (!invitation) return s;
      const guest = { id: invitation.id, name: invitation.email.split("@")[0], email: invitation.email, role: invitation.role };
      return { ...s, invitations: s.invitations.map((entry) => entry.id === id ? { ...entry, status: "accepted" } : entry), lists: s.lists.map((list) => list.id === invitation.listId && !list.members?.some((member) => member.email === invitation.email) ? { ...list, members: [...(list.members ?? [owner]), guest] } : list) };
    }),
    declineInvitation: (id) => setState((s) => ({ ...s, invitations: s.invitations.map((entry) => entry.id === id ? { ...entry, status: "declined" } : entry) })),
    updateMemberRole: (listId, memberId, role) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, members: (list.members ?? [owner]).map((member) => member.id === memberId && member.role !== "owner" ? { ...member, role } : member) } : list) })),
    removeMember: (listId, memberId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, members: (list.members ?? [owner]).filter((member) => member.id !== memberId || member.role === "owner") } : list) })),
  }), [state]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}
