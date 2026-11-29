"use client";

import type { Firestore } from "firebase/firestore";
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  orderBy,
  type Unsubscribe,
} from "firebase/firestore";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { clientDb } from "@/data/firebase/client";
import { useAuthUser } from "@/features/auth/components/auth-gate";

export type DemoItem = { id: string; name: string; emoji: string; quantity: number; checked: boolean };
export type DemoCategory = { id: string; name: string; emoji: string; items: DemoItem[] };
export type DemoMember = { id: string; name: string; email: string; role: "owner" | "editor" | "viewer" };
export type DemoInvitation = { id: string; listId: string; email: string; role: "editor" | "viewer"; status: "pending" | "accepted" | "declined" | "expired"; token?: string; direction?: "sent" | "received"; listName?: string; listEmoji?: string; inviterName?: string; inviterEmail?: string; createdAt?: string };
export type DemoList = { id: string; name: string; emoji: string; color: string; categories: DemoCategory[]; members?: DemoMember[]; updatedAt: string };

type DemoContextValue = {
  lists: DemoList[];
  invitations: DemoInvitation[];
  loading: boolean;
  createList: (name: string, emoji: string, color: string) => Promise<string>;
  deleteList: (id: string) => Promise<void>;
  createCategory: (listId: string, name: string, emoji: string) => Promise<void>;
  deleteCategory: (listId: string, categoryId: string) => Promise<void>;
  createItem: (listId: string, categoryId: string, name: string, emoji: string, quantity: number) => Promise<void>;
  toggleItem: (listId: string, categoryId: string, itemId: string) => Promise<void>;
  deleteItem: (listId: string, categoryId: string, itemId: string) => Promise<void>;
  updateList: (id: string, name: string) => Promise<void>;
  createInvitation: (listId: string, email: string, role: "editor" | "viewer") => Promise<void>;
  acceptInvitation: (id: string) => Promise<void>;
  declineInvitation: (id: string) => Promise<void>;
  updateMemberRole: (listId: string, memberId: string, role: "editor" | "viewer") => Promise<void>;
  removeMember: (listId: string, memberId: string) => Promise<void>;
};

const DemoContext = createContext<DemoContextValue | null>(null);
const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
const makeId = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
const owner = { id: "local-demo-user", name: "Você", email: "demo@to-buy.local", role: "owner" as const };
type LocalState = { lists: DemoList[]; invitations: DemoInvitation[] };
const seed: LocalState = { invitations: [], lists: [
  { id: "mercado", name: "Mercado da semana", emoji: "🛒", color: "mint", updatedAt: "2026-01-01T00:00:00.000Z", members: [owner], categories: [
    { id: "hortifruti", name: "Hortifruti", emoji: "🥑", items: [{ id: "i1", name: "Abacate", emoji: "🥑", quantity: 2, checked: false }, { id: "i2", name: "Banana", emoji: "🍌", quantity: 6, checked: true }] },
    { id: "limpeza", name: "Limpeza", emoji: "🧼", items: [{ id: "i3", name: "Detergente", emoji: "🧴", quantity: 1, checked: false }] },
  ] },
  { id: "casa", name: "Coisinhas para casa", emoji: "🏡", color: "lavender", updatedAt: "2026-01-01T00:00:00.000Z", members: [owner], categories: [
    { id: "geral", name: "Geral", emoji: "✨", items: [{ id: "i4", name: "Lâmpada LED", emoji: "💡", quantity: 2, checked: false }] },
  ] },
] };

function LocalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LocalState>(seed);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    let saved: LocalState | null = null;
    try {
      const raw = localStorage.getItem("to-buy-demo-v1");
      if (raw) saved = JSON.parse(raw) as LocalState;
    } catch { /* Use sample data when local storage is unavailable. */ }
    queueMicrotask(() => {
      if (!active) return;
      if (saved) setState(saved);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!loading) localStorage.setItem("to-buy-demo-v1", JSON.stringify(state));
  }, [loading, state]);

  const value = useMemo<DemoContextValue>(() => ({
    ...state, loading,
    createList: async (name, emoji, color) => {
      const id = makeId();
      setState((s) => ({ ...s, lists: [{ id, name, emoji, color, updatedAt: new Date().toISOString(), members: [owner], categories: [{ id: makeId(), name: "Geral", emoji: "✨", items: [] }] }, ...s.lists] }));
      return id;
    },
    deleteList: async (id) => setState((s) => ({ ...s, lists: s.lists.filter((list) => list.id !== id), invitations: s.invitations.filter((invite) => invite.listId !== id) })),
    createCategory: async (listId, name, emoji) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: [...list.categories, { id: makeId(), name, emoji, items: [] }] } : list) })),
    deleteCategory: async (listId, categoryId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.filter((category) => category.id !== categoryId) } : list) })),
    createItem: async (listId, categoryId, name, emoji, quantity) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: [...category.items, { id: makeId(), name, emoji, quantity, checked: false }] } : category) } : list) })),
    toggleItem: async (listId, categoryId, itemId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: category.items.map((item) => item.id === itemId ? { ...item, checked: !item.checked } : item) } : category) } : list) })),
    deleteItem: async (listId, categoryId, itemId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, categories: list.categories.map((category) => category.id === categoryId ? { ...category, items: category.items.filter((item) => item.id !== itemId) } : category) } : list) })),
    updateList: async (id, name) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === id ? { ...list, name } : list) })),
    createInvitation: async (listId, email, role) => setState((s) => {
      const list = s.lists.find((entry) => entry.id === listId);
      return { ...s, invitations: [{ id: makeId(), listId, email, role, status: "pending", direction: "sent", listName: list?.name, listEmoji: list?.emoji, inviterName: "Você", inviterEmail: "demo@to-buy.local", createdAt: new Date().toISOString() }, ...s.invitations] };
    }),
    acceptInvitation: async (id) => setState((s) => {
      const invitation = s.invitations.find((entry) => entry.id === id);
      if (!invitation) return s;
      const guest = { id: invitation.id, name: invitation.email.split("@")[0], email: invitation.email, role: invitation.role };
      return { ...s, invitations: s.invitations.map((entry) => entry.id === id ? { ...entry, status: "accepted" } : entry), lists: s.lists.map((list) => list.id === invitation.listId && !list.members?.some((member) => member.email === invitation.email) ? { ...list, members: [...(list.members ?? [owner]), guest] } : list) };
    }),
    declineInvitation: async (id) => setState((s) => ({ ...s, invitations: s.invitations.map((entry) => entry.id === id ? { ...entry, status: "declined" } : entry) })),
    updateMemberRole: async (listId, memberId, role) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, members: (list.members ?? [owner]).map((member) => member.id === memberId && member.role !== "owner" ? { ...member, role } : member) } : list) })),
    removeMember: async (listId, memberId) => setState((s) => ({ ...s, lists: s.lists.map((list) => list.id === listId ? { ...list, members: (list.members ?? [owner]).filter((member) => member.id !== memberId || member.role === "owner") } : list) })),
  }), [state, loading]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

type ListSnapshot = { data: DocumentData; categories: DocumentData[]; items: DocumentData[]; members: DocumentData[] };
function FirestoreProvider({ children }: { children: ReactNode }) {
  const user = useAuthUser();
  const [db, setDb] = useState<Firestore | null>(null);
  const [loading, setLoading] = useState(true);

  // Firestore's browser SDK reads the current time during initialization.
  // Defer it until after hydration so Next.js prerendering stays deterministic.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        setDb(clientDb());
      } catch (error) {
        console.error("Failed to initialize Firestore", error);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  const [listIds, setListIds] = useState<string[]>([]);
  const [snapshots, setSnapshots] = useState<Record<string, ListSnapshot>>({});
  const [receivedInvitations, setReceivedInvitations] = useState<DemoInvitation[]>([]);
  const [sentInvitations, setSentInvitations] = useState<DemoInvitation[]>([]);
  const invitations = useMemo(() => [...new Map([...receivedInvitations, ...sentInvitations].map((invite) => [invite.id, invite])).values()], [receivedInvitations, sentInvitations]);
  const subscriptions = useRef(new Map<string, Unsubscribe[]>());

  function forgetUnavailableList(listId: string) {
    subscriptions.current.get(listId)?.forEach((unsubscribe) => unsubscribe());
    subscriptions.current.delete(listId);
    setListIds((current) => current.filter((id) => id !== listId));
    setSnapshots((current) => {
      const remaining = { ...current };
      delete remaining[listId];
      return remaining;
    });
  }

  useEffect(() => {
    if (!db || !user) return;
    const membershipsQuery = query(collectionGroup(db, "members"), where("uid", "==", user.uid));
    return onSnapshot(membershipsQuery, (snapshot) => {
      const ids = snapshot.docs.map((entry) => entry.ref.parent.parent?.id).filter((id): id is string => Boolean(id));
      setListIds([...new Set(ids)]);
      setLoading(false);
    }, (error) => { console.error("Failed to load memberships", error); setLoading(false); });
  }, [db, user]);

  useEffect(() => {
    if (!db || !user) return;
    const next = new Set(listIds);
    for (const [listId, unsubs] of subscriptions.current) {
      if (!next.has(listId)) {
        unsubs.forEach((unsubscribe) => unsubscribe());
        subscriptions.current.delete(listId);
        setSnapshots((current) => {
          const remaining = { ...current };
          delete remaining[listId];
          return remaining;
        });
      }
    }
    for (const listId of listIds) {
      if (subscriptions.current.has(listId)) continue;
      const root = doc(db, "lists", listId);
      const unsubs: Unsubscribe[] = [
        onSnapshot(root, (snapshot) => {
          if (!snapshot.exists()) {
            forgetUnavailableList(listId);
            return;
          }
          setSnapshots((s) => ({ ...s, [listId]: { ...(s[listId] ?? { categories: [], items: [], members: [] }), data: snapshot.data() ?? {} } }));
        }, (error) => {
          if ((error as { code?: string }).code === "permission-denied") {
            forgetUnavailableList(listId);
            return;
          }
          console.error(`Failed to observe list ${listId} document`, error);
        }),
        onSnapshot(query(collection(db, "lists", listId, "categories"), orderBy("order")), (snapshot) => setSnapshots((s) => ({ ...s, [listId]: { ...(s[listId] ?? { data: {}, items: [], members: [] }), categories: snapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id })) } })), (error) => {
          if ((error as { code?: string }).code === "permission-denied") forgetUnavailableList(listId);
          else console.error(`Failed to observe categories for list ${listId}`, error);
        }),
        onSnapshot(query(collection(db, "lists", listId, "items"), orderBy("createdAt")), (snapshot) => setSnapshots((s) => ({ ...s, [listId]: { ...(s[listId] ?? { data: {}, categories: [], members: [] }), items: snapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id })) } })), (error) => {
          if ((error as { code?: string }).code === "permission-denied") forgetUnavailableList(listId);
          else console.error(`Failed to observe items for list ${listId}`, error);
        }),
        onSnapshot(collection(db, "lists", listId, "members"), (snapshot) => setSnapshots((s) => ({ ...s, [listId]: { ...(s[listId] ?? { data: {}, categories: [], items: [] }), members: snapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id })) } })), (error) => {
          if ((error as { code?: string }).code === "permission-denied") forgetUnavailableList(listId);
          else console.error(`Failed to observe members for list ${listId}`, error);
        }),
      ];
      subscriptions.current.set(listId, unsubs);
    }
    return () => { /* Subscriptions are reconciled when membership IDs change and on unmount below. */ };
  }, [db, listIds, user]);

  useEffect(() => () => {
    subscriptions.current.forEach((unsubs) => unsubs.forEach((unsubscribe) => unsubscribe()));
    subscriptions.current.clear();
  }, []);

  useEffect(() => {
    if (!db || !user?.email) return;
    const invitationQuery = query(collection(db, "invitations"), where("inviteeEmail", "==", user.email.toLowerCase()));
    return onSnapshot(invitationQuery, (snapshot) => setReceivedInvitations(snapshot.docs.map((entry) => {
      const data = entry.data();
      return { id: entry.id, listId: data.listId, email: data.inviteeEmail, role: data.role, status: data.status, token: data.token, direction: "received", listName: data.listName, listEmoji: data.listEmoji, inviterName: data.inviterName, inviterEmail: data.inviterEmail, createdAt: data.createdAt?.toDate?.().toISOString?.() };
    })), (error) => console.error("Failed to load received invitations", error));
  }, [db, user]);

  useEffect(() => {
    if (!db || !user) return;
    const invitationQuery = query(collection(db, "invitations"), where("invitedBy", "==", user.uid));
    return onSnapshot(invitationQuery, (snapshot) => setSentInvitations(snapshot.docs.map((entry) => {
      const data = entry.data();
      return { id: entry.id, listId: data.listId, email: data.inviteeEmail, role: data.role, status: data.status, token: data.token, direction: "sent", listName: data.listName, listEmoji: data.listEmoji, inviterName: data.inviterName, inviterEmail: data.inviterEmail, createdAt: data.createdAt?.toDate?.().toISOString?.() };
    })), (error) => console.error("Failed to load sent invitations", error));
  }, [db, user]);

  const lists = useMemo<DemoList[]>(() => listIds.flatMap((id) => {
    const snapshot = snapshots[id];
    if (!snapshot?.data) return [];
    const categories = snapshot.categories.map((category) => ({
      id: String(category.id), name: String(category.name), emoji: String(category.emoji),
      items: snapshot.items.filter((item) => item.categoryId === category.id).map((item) => ({
        id: String(item.id), name: String(item.name), emoji: String(item.emoji), quantity: Number(item.quantity), checked: Boolean(item.checked),
      })),
    }));
    const members = snapshot.members.map((member) => ({
      id: String(member.uid ?? member.id), name: String(member.displayName ?? member.email ?? member.uid ?? "Participante"),
      email: String(member.email ?? ""), role: member.role as DemoMember["role"],
    }));
    const updatedAt = snapshot.data.updatedAt?.toDate?.().toISOString?.() ?? "";
    return [{ id, name: String(snapshot.data.name ?? "Lista"), emoji: String(snapshot.data.emoji ?? "🛒"), color: String(snapshot.data.color ?? "mint"), categories, members, updatedAt }];
  }), [listIds, snapshots]);

  const isLoading = !db || loading || listIds.some((id) => !snapshots[id]?.data);
  const value = useMemo<DemoContextValue>(() => ({
    lists, invitations, loading: isLoading,
    createList: async (name, emoji, color) => {
      if (!user) throw new Error("not-authenticated");
      if (!db) throw new Error("firestore-not-ready");
      const listRef = doc(collection(db, "lists"));
      const categoryRef = doc(collection(db, "lists", listRef.id, "categories"));
      const batch = writeBatch(db);
      batch.set(listRef, { name, emoji, color, ownerId: user.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      batch.set(doc(db, "lists", listRef.id, "members", user.uid), {
        uid: user.uid,
        role: "owner",
        invitedBy: user.uid,
        joinedAt: serverTimestamp(),
        displayName: user.displayName ?? user.email ?? "Você",
        ...(user.email ? { email: user.email.toLowerCase() } : {}),
      });
      batch.set(categoryRef, { name: "Geral", emoji: "✨", order: 0, createdAt: serverTimestamp() });
      await batch.commit();
      return listRef.id;
    },
    deleteList: async (id) => {
      if (!db || !user) throw new Error("firestore-not-ready");
      const token = await user.getIdToken();
      const response = await fetch("/api/lists/" + id, { method: "DELETE", headers: { Authorization: "Bearer " + token } });
      if (!response.ok) throw new Error("list-delete-failed");
      forgetUnavailableList(id);
    },
    createCategory: async (listId, name, emoji) => {
      if (!db) throw new Error("firestore-not-ready");
      const ref = doc(collection(db, "lists", listId, "categories"));
      await setDoc(ref, { name, emoji, order: lists.find((list) => list.id === listId)?.categories.length ?? 0, createdAt: serverTimestamp() });
    },
    deleteCategory: async (listId, categoryId) => {
      if (!db) throw new Error("firestore-not-ready");
      const items = await getDocs(query(collection(db, "lists", listId, "items"), where("categoryId", "==", categoryId)));
      const batch = writeBatch(db);
      items.docs.forEach((item) => batch.delete(item.ref));
      batch.delete(doc(db, "lists", listId, "categories", categoryId));
      await batch.commit();
    },
    createItem: async (listId, categoryId, name, emoji, quantity) => {
      if (!db || !user) throw new Error("firestore-not-ready");
      const ref = doc(collection(db, "lists", listId, "items"));
      await setDoc(ref, { name, emoji, categoryId, quantity, checked: false, createdBy: user?.uid ?? "", createdAt: serverTimestamp() });
    },
    toggleItem: async (listId, _categoryId, itemId) => {
      if (!db) throw new Error("firestore-not-ready");
      const item = lists.find((list) => list.id === listId)?.categories.flatMap((category) => category.items).find((entry) => entry.id === itemId);
      if (!item) return;
      await updateDoc(doc(db, "lists", listId, "items", itemId), { checked: !item.checked });
    },
    deleteItem: async (listId, _categoryId, itemId) => {
      if (!db) throw new Error("firestore-not-ready");
      await deleteDoc(doc(db, "lists", listId, "items", itemId));
    },
    updateList: async (id, name) => {
      if (!db) throw new Error("firestore-not-ready");
      await updateDoc(doc(db, "lists", id), { name, updatedAt: serverTimestamp() });
    },
    createInvitation: async (listId, email, role) => {
      if (!user) throw new Error("not-authenticated");
      const token = await user?.getIdToken();
      const response = await fetch("/api/invitations", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ listId, email, role }) });
      const result = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? "invitation-create-failed");
    },
    acceptInvitation: async (id) => {
      if (!user) throw new Error("not-authenticated");
      const invitation = invitations.find((entry) => entry.id === id);
      if (!invitation?.token) throw new Error("invitation-token-missing");
      const token = await user?.getIdToken();
      const response = await fetch("/api/invitations/" + id, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ action: "accept", token: invitation.token }) });
      if (!response.ok) throw new Error("invitation-accept-failed");
    },
    declineInvitation: async (id) => {
      if (!user) throw new Error("not-authenticated");
      const invitation = invitations.find((entry) => entry.id === id);
      if (!invitation?.token) throw new Error("invitation-token-missing");
      const token = await user?.getIdToken();
      const response = await fetch("/api/invitations/" + id, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ action: "decline", token: invitation.token }) });
      if (!response.ok) throw new Error("invitation-decline-failed");
    },
    updateMemberRole: async (listId, memberId, role) => {
      if (!db) throw new Error("firestore-not-ready");
      await updateDoc(doc(db, "lists", listId, "members", memberId), { role });
    },
    removeMember: async (listId, memberId) => {
      if (!db) throw new Error("firestore-not-ready");
      await deleteDoc(doc(db, "lists", listId, "members", memberId));
    },
  }), [db, invitations, isLoading, lists, user]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function DemoProvider({ children }: { children: ReactNode }) {
  return demoMode ? <LocalProvider>{children}</LocalProvider> : <FirestoreProvider>{children}</FirestoreProvider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}
