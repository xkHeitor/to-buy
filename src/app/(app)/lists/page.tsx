import { Suspense } from "react";
import { DemoLists } from "@/features/demo/demo-lists";

export default function ListsPage() {
  return (
    <Suspense fallback={<div role="status" className="grid min-h-48 place-items-center text-sm text-muted-foreground">Carregando suas listas...</div>}>
      <DemoLists />
    </Suspense>
  );
}
