# BordoCRM — versão publicada (versao-online)

Cópia fiel, byte a byte, do código-fonte do sistema que está no ar no Muse
(Space `flowcrm-nautico`), feita em 28/12/2026. Nada foi reescrito, resumido
ou simplificado: `client/src/App.tsx` é o arquivo original completo.

## Estrutura

- `client/` — React + TypeScript + Tailwind 4. `src/App.tsx` (sistema inteiro),
  `src/theme.css` (cores claro/escuro), `src/main.tsx`, `src/api.ts`,
  `src/assets/` (logos e fotos da frota), `index.html`, `build.mjs`, `tsconfig.json`.
- `server/src/` — ações do servidor (`actions.ts`: getState, saveState,
  resetExample) e `schema.ts` (tabela app_state).
- `drizzle/` — migrações SQL do banco.
- `package.json`, `bun.lock`, `bunfig.toml`, `tsconfig.base.json`, `space.json`,
  `DATA-PLAN.md`, `icon.webp`.
- `build/` — build compilado que está publicado (client-dist e server-dist),
  só como referência; a fonte da verdade é o código em client/ e server/.
- `DESIGN.md` — cores, fontes, medidas e ícones exatos.
- `TELAS.md` — cada tela, janela, botão, filtro e regra.

## Dependências não portáveis (importante)

Este código foi feito para rodar dentro do Muse e **não roda fora dele sem
substituir o SDK da plataforma**:

- `@hatch/space-sdk` aponta para um tarball local da plataforma
  (`file:/opt/hatch/skills/spaces/ts-runtime/dist/space-sdk.tgz` no package.json).
  Ele fornece o cliente RPC (`createActionClient`), o QueryClient, o build do
  cliente (`buildClient`) e o `defineAction` do servidor.
- `lucide-react` também aponta para um tarball local
  (`file:/home/hatch/workspace/space-deps/flowcrm-nautico/...tgz`).
  Fora do Muse, troque pela versão pública do npm.
- As demais dependências são públicas: react 19.2.5, @tanstack/react-query
  5.100.10, drizzle-orm 0.45.2, recharts 2.15.3, zod 4.4.3, tailwindcss 4.1.13.

Para rodar fora: substituir `@hatch/space-sdk/client` por um cliente HTTP
próprio chamando as ações, `@hatch/space-sdk` do servidor por um servidor
HTTP (ex.: Bun/Hono) expondo getState/saveState/resetExample, e o build.mjs
por Vite ou equivalente. O App.tsx em si não precisa mudar além dos imports
do SDK (`SafeAreaTopScrim` e `api`).

## O que ficou de fora, de propósito

- `app.db` (e -shm/-wal): banco com os dados salvos do dono. Não vai para o
  GitHub. Sem ele, o sistema abre com os dados de exemplo.
- `node_modules`, `audits`, `.harness`, `.space-build*`, `dist-cvm`,
  `.tsbuildinfo`: gerados pela plataforma, sem valor de fonte.
- Nenhuma chave, senha ou token real: canais WhatsApp/Instagram, Pix e robô
  estão em modo de teste/simulados; campos de token/chave são só mascarados
  e vazios ou de exemplo. Varredura de segredos feita antes do envio.
