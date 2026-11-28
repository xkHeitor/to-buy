"use client";

import { useMemo, useState } from "react";

const groups = [
  { label: "Populares", emojis: ["🛒","🧺","🛍️","🏠","❤️","⭐","✨","🎁","📌","✅","📝","📦"] },
  { label: "Comidas", emojis: ["🍎","🍐","🍊","🍋","🍌","🍉","🍇","🍓","🫐","🍒","🍑","🥭","🍍","🥥","🥝","🍅","🍆","🥑","🥦","🥬","🥒","🌶️","🌽","🥕","🧄","🧅","🥔","🍠","🥐","🥖","🍞","🥨","🧀","🥚","🍳","🧈","🥞","🧇","🥓","🥩","🍗","🍖","🌭","🍔","🍟","🍕","🥪","🌮","🌯","🥗","🍝","🍜","🍣","🍱","🍚","🍙","🍦","🍰","🍫","🍿","☕","🧃","🥛"] },
  { label: "Casa", emojis: ["🏡","🛏️","🛋️","🚿","🛁","🚽","🧻","🧼","🪥","🧴","🧹","🧽","🪣","🧺","🪟","💡","🔌","🪴","🪑","🧯"] },
  { label: "Outros", emojis: ["🐶","🐱","🌸","🌻","🌿","🎈","🎉","🎨","📚","✏️","🔋","🔧","🪛","🚗","🚲","👶","👕","👟","🧢","💊"] },
];

type EmojiPickerProps = { value: string; onChange: (emoji: string) => void; label?: string };

export function EmojiPicker({ value, onChange, label = "Escolher emoji" }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => groups.map((group) => ({
    ...group,
    emojis: group.emojis.filter((emoji) => !search || emoji.includes(search)),
  })).filter((group) => group.emojis.length > 0), [search]);

  return (
    <div className="relative shrink-0">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen((current) => !current)} className="grid size-12 place-items-center rounded-xl border border-border bg-white text-2xl transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
        {value}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-[min( min(20rem, calc(100vw - 2rem)), 20rem)] rounded-2xl border border-border bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-bold">{label}</p><button type="button" onClick={() => setOpen(false)} aria-label="Fechar seletor de emoji" className="rounded-full px-2 text-lg text-muted-foreground hover:bg-muted">×</button></div>
          <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar emoji..." aria-label="Buscar emoji" className="mb-3 w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
          <div className="max-h-64 space-y-3 overflow-y-auto">
            {filtered.map((group) => <section key={group.label}><h3 className="mb-1 text-xs font-semibold text-muted-foreground">{group.label}</h3><div className="grid grid-cols-8 gap-1">{group.emojis.map((emoji) => <button key={emoji} type="button" onClick={() => { onChange(emoji); setOpen(false); setSearch(""); }} aria-label={emoji} className={`grid size-9 place-items-center rounded-lg text-xl hover:bg-pastel-lavender ${value === emoji ? "bg-pastel-lavender ring-1 ring-primary" : ""}`}>{emoji}</button>)}</div></section>)}
            {filtered.length === 0 && <p className="py-5 text-center text-sm text-muted-foreground">Nenhum emoji encontrado.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
