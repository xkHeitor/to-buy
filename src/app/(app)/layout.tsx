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
          <header className="sticky top-2 z-20 flex items-center gap-2 rounded-3xl border border-border/70 bg-card/95 px-2 py-2 shadow-(--shadow-card) backdrop-blur sm:static sm:gap-3 sm:px-5 sm:py-3">
            <div className="min-w-0 flex-1">
              <Suspense fallback={<div aria-hidden="true" className="h-11 w-full rounded-2xl bg-muted/70" />}>
                <AppNavigation />
              </Suspense>
            </div>
            <div className="shrink-0 border-l border-border/70 pl-1 sm:border-0 sm:pl-0">
              <LogoutButton />
            </div>
          </header>
          {children}
        </div>
      </DemoProvider>
    </AuthGate>
  );
}
