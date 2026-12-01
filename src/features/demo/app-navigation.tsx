"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/lists", label: "Listas", emoji: "🛒" },
  { href: "/invitations", label: "Convites", emoji: "💌" },
  { href: "/account", label: "Conta", emoji: "👤" },
];

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação principal" className="grid w-full grid-cols-3 gap-1 rounded-2xl bg-muted/70 p-1 text-center text-[11px] font-extrabold sm:w-auto sm:gap-1.5 sm:text-sm">
      {navigation.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-10 min-w-0 items-center justify-center gap-1 rounded-xl px-1.5 py-2 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-11 sm:gap-1.5 sm:px-3 sm:py-2 ${active ? "bg-white text-foreground shadow-(--shadow-card)" : "text-muted-foreground hover:bg-white/70 hover:text-foreground"}`}
          >
            <span aria-hidden="true" className="shrink-0">{item.emoji}</span>
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
