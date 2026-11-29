import { Suspense } from "react";
import { DemoInvitations } from "@/features/demo/demo-invitations";

export default function InvitationsPage() {
  return (
    <Suspense fallback={<div role="status" className="grid min-h-48 place-items-center text-sm text-muted-foreground">Carregando convites...</div>}>
      <DemoInvitations />
    </Suspense>
  );
}
