import { Suspense } from "react";
import { DemoListDetail } from "@/features/demo/demo-list-detail";

export default async function ListDetailPage({ params }: { params: Promise<{ listId: string }> }) {
  const { listId } = await params;

  return (
    <Suspense
      fallback={
        <div role="status" className="grid min-h-48 place-items-center text-sm text-muted-foreground">
          Carregando lista...
        </div>
      }
    >
      <DemoListDetail listId={listId} />
    </Suspense>
  );
}
