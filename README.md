# 🛒 to-buy

Listas de compras compartilhadas para casais: simples, coloridas e com categorias. Substitui o caderninho de notas.

## Stack

- **TypeScript** + **Next.js** (App Router) + React
- **Tailwind CSS** + **shadcn/ui** (fonte Nunito, paleta pastel)
- **Firebase** Auth (Google) + Firestore (via Repository + Zod, sem ORM)
- **Vitest** + React Testing Library, **Playwright** (E2E)
- **ESLint** + **Prettier** + `eslint-plugin-boundaries`, **Husky** + lint-staged + commitlint
- **GitHub Actions** (CI) e **Vercel** (deploy)

Tudo no plano gratuito. Sem Cloud Functions: operações de cascata rodam em Route Handlers com `firebase-admin`.

## Como rodar

Requisitos: Node 22+ e pnpm 10+.

```bash
pnpm install
cp .env.example .env.local   # preencha com as chaves do Firebase
pnpm dev                      # http://localhost:3000
```

## Scripts

| Comando              | O que faz                                      |
| -------------------- | ---------------------------------------------- |
| `pnpm dev`           | Servidor de desenvolvimento                    |
| `pnpm build`         | Build de produção                              |
| `pnpm lint`          | ESLint (inclui regras de camadas)              |
| `pnpm format`        | Prettier                                       |
| `pnpm typecheck`     | TypeScript sem emitir arquivos                 |
| `pnpm test:unit`     | Testes unitários (Vitest)                      |
| `pnpm test:coverage` | Cobertura mínima de 70% em `domain/` e `data/` |
| `pnpm test:e2e`      | Testes E2E (Playwright)                        |

## Arquitetura

```
src/
  app/        rotas do Next
  features/   auth, lists, categories, items, invitations, account
  domain/     entidades e regras puras (sem Firebase)
  data/       repositories, converters e schemas Zod
  shared/     ui, utils, tipos e config
```

Regra de dependência (verificada pelo ESLint):

- `domain` → só `domain`
- `shared` → só `shared`
- `data` → `domain`, `shared`
- `features` → `data`, `domain`, `shared`
- `app` → tudo

Princípios: SOLID, KISS, YAGNI. Funções com até ~30 linhas e arquivos com até ~200 linhas.

## Convenções

- Commits seguem [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `test:`, `chore:`).
- Testes: `should <comportamento> when <condição>`. Regras de domínio são escritas com TDD.
- Componentes do shadcn/ui: `pnpm dlx shadcn@latest add <componente>` (os arquivos vão para `src/shared/ui`).

## Decisões (ADR curto)

1. **Firestore sem ORM**: Repository + Zod + `FirestoreDataConverter`.
2. **Vercel em vez de GitHub Pages**: rotas dinâmicas, middleware e Route Handlers.
3. **Sem Cloud Functions**: exigem o plano pago do Firebase; cascata via `firebase-admin` (`recursiveDelete`) em Route Handlers, de forma idempotente.
