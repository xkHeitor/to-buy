import Link from "next/link";
import type { ReactNode } from "react";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { DemoProvider } from "@/features/demo/demo-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <DemoProvider>
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-3 py-3 pb-8 sm:gap-5 sm:px-5 sm:py-5">
          <header className="flex flex-col gap-3 rounded-(--radius-card) bg-card px-3 py-3 shadow-(--shadow-card) sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <nav className="grid grid-cols-3 gap-1 text-center text-xs font-bold sm:flex sm:flex-wrap sm:gap-4 sm:text-sm">
              <Link href="/lists" className="rounded-xl px-2 py-3 transition hover:bg-muted sm:py-2">🛒 Listas</Link>
              <Link href="/invitations" className="rounded-xl px-2 py-3 transition hover:bg-muted sm:py-2">💌 Convites</Link>
              <Link href="/account" className="rounded-xl px-2 py-3 transition hover:bg-muted sm:py-2">👤 Conta</Link>
            </nav>
            <div className="flex justify-end border-t border-border pt-2 sm:border-0 sm:pt-0"><LogoutButton /></div>
          </header>
          {children}
        </div>
      </DemoProvider>
    </AuthGate>
  );
}
