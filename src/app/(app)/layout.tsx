import { Suspense, type ReactNode } from "react";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { DemoProvider } from "@/features/demo/demo-provider";
import { AppNavigation } from "@/features/demo/app-navigation";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <DemoProvider>
        <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-1 flex-col gap-4 overflow-x-hidden px-3 py-3 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:gap-5 sm:px-5 sm:py-5">
          <header className="sticky top-2 z-20 flex flex-col gap-2 rounded-3xl border border-border/70 bg-card/95 px-3 py-2.5 shadow-(--shadow-card) backdrop-blur sm:static sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3">
            <Suspense fallback={<div aria-hidden="true" className="h-12 w-full rounded-2xl bg-muted/70 sm:w-80" />}>
              <AppNavigation />
            </Suspense>
            <div className="flex justify-end border-t border-border/70 pt-2 sm:border-0 sm:pt-0"><LogoutButton /></div>
          </header>
          {children}
        </div>
      </DemoProvider>
    </AuthGate>
  );
}
