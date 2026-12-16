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
4. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um **ID do cliente OAuth** do tipo _Aplicativo da Web_. Em _Origens JavaScript autorizadas_, coloque o endereço do Worker (e `http://localhost:5173` para testar localmente).
5. Coloque o ID em `GOOGLE_CLIENT_ID`, no `wrangler.jsonc`.
6. Cadastre os segredos (eles não vão para o repositório) e publique de novo:

```bash
cd apps/api
pnpm exec wrangler secret put ALLOWED_EMAILS   # e-mails convidados, separados por vírgula
pnpm exec wrangler secret put SESSION_SECRET   # texto aleatório: openssl rand -base64 48
cd ../.. && pnpm run deploy
```

Sem essa configuração a API recusa todo acesso (fica fechada por padrão).

## Segurança

- A API fica fechada: só e-mails da lista `ALLOWED_EMAILS` entram (login com Google), e quem sai da lista perde o acesso na hora.
- O site em si é público, mas não traz dados nem é indexado (`robots.txt` e `X-Robots-Tag`). Os dados só saem da API, com login.
- Respostas levam cabeçalhos de segurança (nosniff, anti-iframe, HSTS).
- Para travar também a tela de login, ative o **Cloudflare Access** (Zero Trust, grátis até 50 pessoas) no domínio do Worker, liberando só os e-mails de vocês. Se ativar, mantenha `/.well-known/*` e `/api/oauth/*` e `/api/mcp` fora do Access, para o Claude conseguir conectar.

## Conector do Claude (assistente)

O Worker é também um servidor MCP em `/api/mcp`, protegido por OAuth com o mesmo login do Google. No Claude: _Configurações → Conectores → Adicionar conector personalizado_, URL `https://SEU-WORKER.workers.dev/api/mcp`. Na primeira vez abre a tela de login do Google; só os e-mails convidados autorizam. Ferramentas: perfil, dia (ler e registrar refeições), histórico, peso, receitas (listar, criar, apagar), cálculo de calorias e plano de 4 semanas. É preciso já ter entrado no app uma vez com a conta, para o perfil existir.

## Assistente dentro do app (Gemini)

O botão flutuante do **Assistente**, disponível em qualquer tela, conversa com o Gemini e usa as mesmas ferramentas do conector (ler o dia, registrar refeições, criar receitas, calcular calorias). Cada conta só enxerga e altera os próprios dados.

1. Crie uma chave em [Google AI Studio](https://aistudio.google.com/apikey), sem vincular cobrança, para ficar na camada gratuita.
2. `cd apps/api && pnpm exec wrangler secret put GEMINI_API_KEY`
3. Opcional: `GEMINI_MODEL` em `vars` do `wrangler.jsonc` para trocar o modelo (padrão `gemini-flash-latest`).

Na camada gratuita os limites são pequenos; ao estourar, o chat avisa e volta depois. Sem a chave, o chat mostra que o assistente não está configurado.

## Offline

O app guarda os arquivos da interface em cache. Os dados do diário precisam de conexão.

## Testes

`pnpm test`
