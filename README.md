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

### Configurando o Firebase (plano gratuito Spark)

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com) e um app Web.
2. **Authentication → Sign-in method**: ative o provedor **Google** e, em _Settings → Authorized
   domains_, adicione o domínio do Vercel.
3. **Firestore Database**: crie o banco e publique as regras: `firebase deploy --only firestore:rules`.
4. Copie as chaves do app Web para `NEXT_PUBLIC_FIREBASE_*` e crie uma **service account**
   (_Project settings → Service accounts_) para `FIREBASE_ADMIN_*` no `.env.local` e no Vercel.

## Scripts

| Comando              | O que faz                                              |
| -------------------- | ------------------------------------------------------ |
| `pnpm dev`           | Servidor de desenvolvimento                            |
| `pnpm build`         | Build de produção                                      |
| `pnpm lint`          | ESLint (inclui regras de camadas)                      |
| `pnpm format`        | Prettier                                               |
| `pnpm typecheck`     | TypeScript sem emitir arquivos                         |
| `pnpm test:unit`     | Testes unitários (Vitest)                              |
| `pnpm test:coverage` | Cobertura mínima de 70% em `domain/` e `data/`         |
| `pnpm test:rules`    | Testes das Firestore Rules (emulador, requer Java 21+) |
| `pnpm test:e2e`      | Testes E2E (Playwright)                                |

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

## Modelo de segurança (Firestore Rules)

- O cliente lê e escreve listas, categorias e itens direto no Firestore, protegido por papel
  (`owner` / `editor` / `viewer`). O `viewer` não escreve nada, nem marcar item.
- **Não** podem ser feitos pelo cliente: apagar lista, criar convite e aceitar convite. Isso passa
  por Route Handlers com `firebase-admin` (token expirável de uso único, e-mail validado).
- "Minhas listas" usa uma collection-group query em `members` filtrada por `uid` (por isso o
  `uid` também é gravado no documento do membro).
- As regras têm testes de contrato em `firestore-tests/` (`pnpm test:rules`).

## Convenções

- Commits seguem [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `test:`, `chore:`).
- Testes: `should <comportamento> when <condição>`. Regras de domínio são escritas com TDD.
- Componentes do shadcn/ui: `pnpm dlx shadcn@latest add <componente>` (os arquivos vão para `src/shared/ui`).

## Decisões (ADR curto)

1. **Firestore sem ORM**: Repository + Zod + `FirestoreDataConverter`.
2. **Vercel em vez de GitHub Pages**: rotas dinâmicas, middleware e Route Handlers.
3. **Sem Cloud Functions**: exigem o plano pago do Firebase; cascata via `firebase-admin` (`recursiveDelete`) em Route Handlers, de forma idempotente.
