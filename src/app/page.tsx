import { LoginButton } from "@/features/auth/components/login-button";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-12 text-center">
      <span className="grid size-24 place-items-center rounded-[2rem] bg-pastel-lavender text-6xl shadow-(--shadow-card)" aria-hidden="true">🛒</span>
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">to-buy</h1>
        <p className="mx-auto max-w-sm text-muted-foreground">Suas listas, do seu jeito. Organize o que precisa, acompanhe suas compras e compartilhe com quem quiser.</p>
      </div>
      <LoginButton />
      <p className="max-w-xs text-xs text-muted-foreground">Um espaço simples para organizar suas compras — sozinho ou em grupo.</p>
    </main>
  );
}
