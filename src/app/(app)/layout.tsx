import Link from "next/link";
import type { ReactNode } from "react";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { DemoProvider } from "@/features/demo/demo-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <DemoProvider>
        <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-1 flex-col gap-4 overflow-x-hidden px-3 py-3 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:gap-5 sm:px-5 sm:py-5">
          <header className="sticky top-2 z-20 flex flex-col gap-2 rounded-3xl border border-border/70 bg-card/95 px-3 py-2.5 shadow-(--shadow-card) backdrop-blur sm:static sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3">
            <nav className="grid grid-cols-3 gap-1 text-center text-xs font-extrabold sm:flex sm:flex-wrap sm:gap-4 sm:text-sm">
              <Link href="/lists" className="flex min-h-11 items-center justify-center rounded-2xl px-2 py-2 transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:py-2">🛒 Listas</Link>
              <Link href="/invitations" className="rounded-xl px-2 py-3 transition hover:bg-muted sm:py-2">💌 Convites</Link>
              <Link href="/account" className="rounded-xl px-2 py-3 transition hover:bg-muted sm:py-2">👤 Conta</Link>
            </nav>
            <div className="flex justify-end border-t border-border/70 pt-2 sm:border-0 sm:pt-0"><LogoutButton /></div>
          </header>
          {children}
        </div>
      </DemoProvider>
    </AuthGate>
  );
}
