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
    <nav aria-label="Navegação principal" className="grid grid-cols-3 gap-1 rounded-2xl bg-muted/70 p-1 text-center text-xs font-extrabold sm:flex sm:w-auto sm:gap-1 sm:text-sm">
      {navigation.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 py-2 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-w-24 ${active ? "bg-white text-foreground shadow-(--shadow-card)" : "text-muted-foreground hover:bg-white/70 hover:text-foreground"}`}
          >
            <span aria-hidden="true">{item.emoji}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
