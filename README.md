# MealMates

PWA para duas pessoas registrarem refeições, receitas e calorias.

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

## Publicar na Cloudflare

1. `cd apps/api && pnpm exec wrangler login`
2. `pnpm exec wrangler d1 create mealmates` e copie o `database_id` para `wrangler.jsonc`.
3. Na raiz: `pnpm db:migrate && pnpm run deploy`
4. No painel Zero Trust, crie uma aplicação do Access para o endereço do Worker, liberando só os e-mails de quem vai usar.
5. Preencha `ACCESS_TEAM_DOMAIN` (ex.: `seu-time.cloudflareaccess.com`) e `ACCESS_AUD` em `wrangler.jsonc` e publique de novo.

Até o passo 5, a API responde 401 (fica fechada por padrão).

## Offline

O app guarda os arquivos da interface em cache. Os dados do diário precisam de conexão.

## Testes

`pnpm test`
