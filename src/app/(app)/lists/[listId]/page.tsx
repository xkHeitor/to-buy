import { Suspense } from "react";
import { DemoListDetail } from "@/features/demo/demo-list-detail";

type ListDetailPageProps = {
  params: Promise<{ listId: string }>;
};

async function ListDetailContent({ params }: ListDetailPageProps) {
  const { listId } = await params;
  return <DemoListDetail listId={listId} />;
}

export default function ListDetailPage({ params }: ListDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div role="status" className="grid min-h-48 place-items-center text-sm text-muted-foreground">
          Carregando lista...
        </div>
      }
    >
      <ListDetailContent params={params} />
    </Suspense>
  );
}
