# MealMates

PWA para registrar refeições, receitas e calorias. Cada conta convidada tem o próprio perfil; as receitas são compartilhadas.

- `apps/web`: React + Vite (PWA)
- `apps/api`: Hono (função Node na Vercel; servidor local em desenvolvimento)
- `packages/db`: schema Drizzle e migrações (Postgres)
- `packages/shared`: tipos, validação, cálculos e plano de 4 semanas

As calorias são estimativas e não substituem orientação profissional.

## Rodar localmente

Requer Node 22+ e pnpm.

```bash
pnpm install
cp apps/api/.dev.vars.example apps/api/.dev.vars
pnpm dev              # abra http://localhost:5173
```

Com `DEV_BYPASS_AUTH=true`, a tela de login mostra um botão de desenvolvimento (só em localhost).

## Publicar na Vercel

1. Crie o projeto na Vercel a partir deste repositório, com a raiz na pasta do projeto.
2. Em **Storage**, crie um banco **Neon** e conecte ao projeto (define `DATABASE_URL`).
3. Em **Settings → Environment Variables**, cadastre `ALLOWED_EMAILS`, `SESSION_SECRET` (`openssl rand -base64 48`), `GEMINI_API_KEY` e `GOOGLE_CLIENT_ID`.
4. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um **ID do cliente OAuth** do tipo *Aplicativo da Web*, com o endereço do app em *Origens JavaScript autorizadas*.
5. Cada push na `main` publica. As migrações rodam durante o build.

No desenvolvimento, o banco é um Postgres embutido (PGlite) em `apps/api/.pglite`, criado e migrado sozinho.

Sem essa configuração a API recusa todo acesso (fica fechada por padrão).

## Segurança

- A API fica fechada: só e-mails da lista `ALLOWED_EMAILS` entram (login com Google), e quem sai da lista perde o acesso na hora.
- O site em si é público, mas não traz dados nem é indexado (`robots.txt` e `X-Robots-Tag`). Os dados só saem da API, com login.
- Respostas levam cabeçalhos de segurança (nosniff, anti-iframe, HSTS).

## Conector do Claude (assistente)

A API é também um servidor MCP em `/api/mcp`, protegido por OAuth com o mesmo login do Google. No Claude: _Configurações → Conectores → Adicionar conector personalizado_, URL `https://SEU-APP.vercel.app/api/mcp`. Na primeira vez abre a tela de login do Google; só os e-mails convidados autorizam. Ferramentas: perfil, dia (ler e registrar refeições), histórico, peso, receitas (listar, criar, apagar), cálculo de calorias e plano de 4 semanas. É preciso já ter entrado no app uma vez com a conta, para o perfil existir.

## Assistente dentro do app (Gemini)

O botão flutuante do **Assistente**, disponível em qualquer tela, conversa com o Gemini e usa as mesmas ferramentas do conector (ler o dia, registrar refeições, criar receitas, calcular calorias). Cada conta só enxerga e altera os próprios dados.

1. Crie uma chave em [Google AI Studio](https://aistudio.google.com/apikey), sem vincular cobrança, para ficar na camada gratuita.
2. Cadastre como `GEMINI_API_KEY` (em desenvolvimento, em `apps/api/.dev.vars`).
3. Opcional: a variável `GEMINI_MODEL` troca o modelo (padrão `gemini-flash-latest`).

Na camada gratuita os limites são pequenos; ao estourar, o chat avisa e volta depois. Sem a chave, o chat mostra que o assistente não está configurado.

## Offline

O app guarda os arquivos da interface em cache. Os dados do diário precisam de conexão.

## Testes

`pnpm test`
