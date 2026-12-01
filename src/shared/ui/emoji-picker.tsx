"use client";

import { useMemo, useState } from "react";

const groups = [
  { label: "Populares", emojis: ["🛒", "🧺", "🛍️", "🏠", "❤️", "⭐", "✨", "🎁", "📌", "✅", "📝", "📦", "💝", "🧹", "🪴", "🔑"] },
  { label: "Frutas", emojis: ["🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍈", "🍏", "🍅", "🥑", "🫒"] },
  { label: "Verduras e legumes", emojis: ["🍆", "🥦", "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🧄", "🧅", "🥔", "🍠", "🫘", "🥜", "🫛", "🍄"] },
  { label: "Comidas", emojis: ["🥐", "🥖", "🍞", "🥨", "🧀", "🥚", "🍳", "🧈", "🥞", "🧇", "🥓", "🥩", "🍗", "🍖", "🌭", "🍔", "🍟", "🍕", "🥪", "🥙", "🧆", "🌮", "🌯", "🫔", "🥗", "🥘", "🍝", "🍜", "🍲", "🍛", "🍣", "🍱", "🍚", "🍙", "🍘", "🥟", "🍤", "🍦", "🍧", "🍨", "🍩", "🍪", "🎂", "🍰", "🧁", "🍫", "🍬", "🍭", "🍿"] },
  { label: "Bebidas", emojis: ["☕", "🫖", "🍵", "🧋", "🥤", "🧃", "🥛", "🍼", "🧉", "🍶", "🍺", "🍷", "🥂", "🍹", "🍸", "🧊", "💧"] },
  { label: "Casa", emojis: ["🏡", "🛏️", "🛋️", "🚿", "🛁", "🚽", "🧻", "🧼", "🪥", "🧴", "🧹", "🧽", "🪣", "🧺", "🪟", "💡", "🔌", "🪴", "🪑", "🧯", "🪞", "🛠️", "🪜", "🧰", "🧷", "🪠"] },
  { label: "Higiene e cuidados", emojis: ["🧴", "🧼", "🪥", "🪒", "🧽", "🧻", "🩹", "🩺", "💊", "🩸", "🧖", "🧘", "🧺", "🪮", "🧦", "🩲"] },
  { label: "Pets e natureza", emojis: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🦋", "🐝", "🌸", "🌻", "🌼", "🪻", "🌷", "🌹", "🌱", "🌿", "🍀", "🌳", "🌵", "🍁"] },
  { label: "Roupas e acessórios", emojis: ["👕", "👖", "🧥", "🥼", "🦺", "👗", "👔", "👚", "🩱", "🩳", "🩴", "👟", "🥾", "🥿", "👠", "🧢", "👒", "🎩", "🧤", "🧣", "🧦", "🎒", "👜", "👛", "💍", "⌚"] },
  { label: "Outros", emojis: ["🎈", "🎉", "🎨", "📚", "✏️", "🖊️", "📎", "🔋", "🔧", "🪛", "🚗", "🚲", "🚌", "✈️", "👶", "🧸", "⚽", "🏀", "🎾", "🎮", "🎧", "📱", "💻", "🔒", "💰", "💳"] },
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
        <div className="absolute left-0 top-full z-40 mt-2 flex max-h-[min(75dvh,34rem)] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-white p-3 shadow-xl">
          <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-bold">{label}</p>
            <button type="button" onClick={() => { setOpen(false); setSearch(""); }} aria-label="Fechar seletor de emoji" className="grid size-9 shrink-0 place-items-center rounded-full text-xl text-muted-foreground hover:bg-muted">×</button>
          </div>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar emoji..." aria-label="Buscar emoji" className="mb-3 min-h-11 w-full shrink-0 rounded-xl border border-border px-3 text-base outline-none focus:border-primary sm:text-sm" />
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-1">
            {filtered.map((group) => <section key={group.label}><h3 className="mb-1 text-xs font-semibold text-muted-foreground">{group.label}</h3><div className="grid grid-cols-7 gap-1 sm:grid-cols-8">{group.emojis.map((emoji) => <button key={emoji} type="button" onClick={() => { onChange(emoji); setOpen(false); setSearch(""); }} aria-label={emoji} className={`grid size-8 place-items-center rounded-lg text-xl hover:bg-pastel-lavender sm:size-9 ${value === emoji ? "bg-pastel-lavender ring-1 ring-primary" : ""}`}>{emoji}</button>)}</div></section>)}
            {filtered.length === 0 && <p className="py-5 text-center text-sm text-muted-foreground">Nenhum emoji encontrado.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
