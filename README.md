# 🛒 to-buy

Listas de compras pessoais e compartilhadas. Organize compras por categorias, marque itens conforme compra e convide outras pessoas para colaborar.

## Rodar localmente com Firebase

Requisitos: Node.js 22+ e pnpm 10+.

1. Instale as dependências e copie as variáveis:

```bash
pnpm install
cp .env.example .env.local
```

2. No Firebase Console do projeto `to-buy-dev`:
   - Em **Authentication → Sign-in method**, habilite Google.
   - Em **Authentication → Settings → Authorized domains**, confirme `localhost`.
   - Crie o Firestore Database.
   - Publique as regras do repositório: `firebase deploy --only firestore:rules`.

3. Inicie a aplicação:

```bash
pnpm dev
```

Abra http://localhost:3000 e entre com Google. As listas, categorias e itens são persistidos no Firestore e sincronizados em tempo real entre os participantes.

O arquivo `.env.example` contém a configuração pública do app Web de desenvolvimento. A Firebase Web API key é destinada ao SDK cliente; a segurança dos dados é aplicada pelas Firestore Security Rules.

## Firebase Admin (operações administrativas)

O fluxo de login Google e as operações normais de listas usam o Firebase Web SDK. Para criar/aceitar convites, excluir listas com subcoleções e excluir contas, a API usa Firebase Admin.

1. No Firebase Console, abra **Project settings → Service accounts**.
2. Gere uma chave privada para uma service account do projeto `to-buy-dev`.
3. Copie os valores do JSON para o seu `.env.local` (não comite esse arquivo):

```dotenv
FIREBASE_ADMIN_PROJECT_ID=to-buy-dev
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-...@to-buy-dev.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"
```

Nunca coloque a chave privada no código, no frontend, em commits ou em mensagens. Se a chave for exposta acidentalmente, revogue-a no Google Cloud Console e gere outra.

Sem as credenciais Admin, login, listas, categorias e itens continuam funcionando; as operações administrativas retornam erro até configurar a service account.

## Modo demonstração

Para usar a versão sem Firebase, defina no `.env.local`:

```dotenv
NEXT_PUBLIC_DEMO_MODE=true
```

Reinicie `pnpm dev`. O botão de entrada passa a criar uma sessão de demonstração e os dados ficam no `localStorage` do navegador. Esse modo não sincroniza entre pessoas e não deve ser habilitado em produção.

## Funcionalidades

- Login com Google e perfil de usuário.
- Listas pessoais e compartilhadas, com emoji e cor.
- Categorias e itens com emojis selecionáveis, quantidade e checkbox de comprado.
- Atualizações em tempo real via Firestore.
- Papéis owner/editor/viewer aplicados pelas Firestore Security Rules.
- Convites por e-mail com link de aceite e expiração.
- Exclusão de listas e contas com limpeza das subcoleções e convites.

## Scripts

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Build de produção |
| `pnpm lint` | ESLint |
| `pnpm format` | Formata arquivos |
| `pnpm format:check` | Verifica formatação |
| `pnpm typecheck` | TypeScript sem emitir arquivos |
| `pnpm test:unit` | Testes unitários |
| `pnpm test:rules` | Testes Firestore Rules no emulador (Java 21+) |
| `pnpm test:e2e` | Testes E2E Playwright |

## Stack e arquitetura

- TypeScript, Next.js App Router, React e Tailwind CSS.
- Firebase Authentication (Google), Firestore e Firebase Admin para operações privilegiadas.
- Firestore Rules como fronteira de autorização; não confiar apenas na UI.
- Vitest, React Testing Library, Playwright, ESLint, Prettier e GitHub Actions.

```
src/
  app/        rotas Next.js e Route Handlers
  features/   auth, lists, categories, items, invitations, account
  domain/     entidades e regras puras
  data/       Firebase, converters, schemas e repositories
  shared/     UI e utilitários
```

## Convenções

- Conventional Commits (`feat:`, `fix:`, `test:`, `chore:`).
- TDD para regras de domínio e segurança.
- SOLID, KISS e YAGNI; evitar abstrações sem necessidade.
