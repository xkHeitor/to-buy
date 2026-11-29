import { Suspense } from "react";
import { DemoAccount } from "@/features/demo/demo-account";

export default function AccountPage() {
  return (
    <Suspense fallback={<div role="status" className="grid min-h-48 place-items-center text-sm text-muted-foreground">Carregando sua conta...</div>}>
      <DemoAccount />
    </Suspense>
  );
}
