import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { getSessionUser } from "@/features/auth/server/session";
import { DemoProvider } from "@/features/demo/demo-provider";
import { Skeleton } from "@/shared/ui/skeleton";

async function SessionGuard({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/api/auth/expired");
  return <AuthGate><DemoProvider>{children}</DemoProvider></AuthGate>;
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4">
      <header className="flex items-center justify-between gap-3 rounded-(--radius-card) bg-card px-4 py-3 shadow-(--shadow-card)">
        <nav className="flex flex-wrap items-center gap-3 text-sm font-bold sm:gap-4">
          <Link href="/lists">🛒 Listas</Link>
          <Link href="/invitations">💌 Convites</Link>
          <Link href="/account">👤 Conta</Link>
        </nav>
        <LogoutButton />
      </header>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <SessionGuard>{children}</SessionGuard>
      </Suspense>
    </div>
  );
}
