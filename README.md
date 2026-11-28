# 🛒 to-buy

Listas de compras compartilhadas: simples, coloridas, mobile-first e com categorias. O objetivo é substituir o caderninho de notas.

## Começar localmente (sem Firebase)

Requisitos: Node.js 22+ e pnpm 10+.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Abra http://localhost:3000 e clique em **Experimentar agora**. O modo local já vem habilitado: não precisa criar projeto Firebase nem configurar credenciais.

O modo local oferece:
- Criar, abrir e excluir listas.
- Criar e excluir categorias.
- Adicionar, marcar como comprado e excluir itens.
- Definir emoji e quantidade.
- Persistência no `localStorage` do navegador, inclusive após reiniciar o servidor.
- Convites simulados e exclusão dos dados locais pela tela Conta.

Os dados de demonstração ficam apenas no navegador atual. Não há sincronização entre dispositivos nem envio real de convites nesse modo.

## Ativar Firebase (quando formos validar integração)

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com) e um app Web.
2. Em Authentication → Sign-in method, ative Google e configure os domínios autorizados.
3. Crie o Firestore e publique as regras: `firebase deploy --only firestore:rules`.
4. Preencha as variáveis Firebase Web e Admin no `.env.local`.
5. Defina `NEXT_PUBLIC_DEMO_MODE=false` e reinicie o servidor.

**Importante:** o modo de demonstração é permitido automaticamente em desenvolvimento. Em produção ele fica desativado, a menos que seja explicitamente habilitado. Não publique com `NEXT_PUBLIC_DEMO_MODE=true`.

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
- Firebase Auth Google + Firestore (integração real).
- Repository + Zod + FirestoreDataConverter, sem ORM.
- Vitest, React Testing Library, Playwright, ESLint, Prettier e GitHub Actions.

```
src/
  app/        rotas Next.js e Route Handlers
  features/   auth, lists, categories, items, invitations, account, demo
  domain/     entidades e regras puras
  data/       Firebase, converters, schemas
  shared/     UI e utilitários
```

## Escopo ainda dependente da integração Firebase

O MVP local permite validar a experiência e o fluxo de compras. Para uso colaborativo real ainda é necessário conectar os repositories ao Firestore, persistir listas/membros/itens no backend, implementar convites por token/e-mail, gerenciamento real de papéis e exclusão em cascata via Firebase Admin. O modo local não substitui as regras de segurança do Firestore.

## Convenções

- Conventional Commits (`feat:`, `fix:`, `test:`, `chore:`).
- TDD para regras de domínio e segurança.
- SOLID, KISS e YAGNI; evitar abstrações sem necessidade.
