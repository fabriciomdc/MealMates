# MealMates

PWA para registrar refeições, receitas e calorias. Cada conta convidada tem o próprio perfil; as receitas são compartilhadas.

- `apps/web`: React + Vite (PWA)
- `apps/api`: Hono em Cloudflare Workers (também serve o site)
- `packages/db`: schema Drizzle (D1)
- `packages/shared`: tipos, validação, cálculos e plano de 4 semanas

As calorias são estimativas e não substituem orientação profissional.

## Rodar localmente

Requer Node 22+ e pnpm.

```bash
pnpm install
cp apps/api/.dev.vars.example apps/api/.dev.vars
pnpm build            # gera apps/web/dist, usado pelo Worker
pnpm db:migrate:local
pnpm dev              # abra http://localhost:5173
```

Com `DEV_BYPASS_AUTH=true`, a tela de login mostra um botão de desenvolvimento (só em localhost).

## Publicar na Cloudflare

1. `cd apps/api && pnpm exec wrangler login`
2. `pnpm exec wrangler d1 create mealmates` e copie o `database_id` para `wrangler.jsonc`.
3. Na raiz: `pnpm db:migrate && pnpm run deploy`
4. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um **ID do cliente OAuth** do tipo *Aplicativo da Web*. Em *Origens JavaScript autorizadas*, coloque o endereço do Worker (e `http://localhost:5173` para testar localmente).
5. Coloque o ID em `GOOGLE_CLIENT_ID`, no `wrangler.jsonc`.
6. Cadastre os segredos (eles não vão para o repositório) e publique de novo:

```bash
cd apps/api
pnpm exec wrangler secret put ALLOWED_EMAILS   # e-mails convidados, separados por vírgula
pnpm exec wrangler secret put SESSION_SECRET   # texto aleatório: openssl rand -base64 48
cd ../.. && pnpm run deploy
```

Sem essa configuração a API recusa todo acesso (fica fechada por padrão).

## Offline

O app guarda os arquivos da interface em cache. Os dados do diário precisam de conexão.

## Testes

`pnpm test`
