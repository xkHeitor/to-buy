export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="text-6xl" aria-hidden="true">
        🛒
      </span>
      <h1 className="text-3xl font-bold">to-buy</h1>
      <p className="text-muted-foreground">Suas listas de compras, juntinhos.</p>
    </main>
  );
}
