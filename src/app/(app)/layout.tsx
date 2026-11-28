import Link from "next/link";
import type { ReactNode } from "react";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { DemoProvider } from "@/features/demo/demo-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <DemoProvider>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4">
          <header className="flex items-center justify-between gap-3 rounded-(--radius-card) bg-card px-4 py-3 shadow-(--shadow-card)">
            <nav className="flex flex-wrap items-center gap-3 text-sm font-bold sm:gap-4">
              <Link href="/lists">🛒 Listas</Link>
              <Link href="/invitations">💌 Convites</Link>
              <Link href="/account">👤 Conta</Link>
            </nav>
            <LogoutButton />
          </header>
          {children}
        </div>
      </DemoProvider>
    </AuthGate>
  );
}
