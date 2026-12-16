import { profiles } from "@mealmates/db";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono, type Context } from "hono";
import { jwtVerify, SignJWT } from "jose";
import { z } from "zod";
import { isInvited, sessionKey, verifyGoogle, type AppEnv } from "./auth.ts";
import { pkceMatches, redirectAllowed, safeJson } from "./oauth-core.ts";
import { handleRpc } from "./rpc.ts";
import { INSTRUCTIONS, tools, type Ctx } from "./tools.ts";

const CODE = "mm-code";
const ACCESS = "mm-mcp";
const REFRESH = "mm-refresh";
const TTL = { [CODE]: 120, [ACCESS]: 60 * 60, [REFRESH]: 60 * 60 * 24 * 30 };

const origin = (c: Context<AppEnv>) => new URL(c.req.url).origin;
const noStore = (c: Context<AppEnv>) => c.header("Cache-Control", "no-store");

async function sign(c: Context<AppEnv>, aud: keyof typeof TTL, claims: Record<string, unknown>) {
  const key = sessionKey(c);
  if (!key) throw new Error("SESSION_SECRET ausente");
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(aud)
    .setIssuedAt()
    .setExpirationTime(`${TTL[aud]}s`)
    .sign(key);
}

async function verify(c: Context<AppEnv>, token: string, aud: string): Promise<Record<string, unknown> | undefined> {
  const key = sessionKey(c);
  if (!key) return undefined;
  try {
    return (await jwtVerify(token, key, { algorithms: ["HS256"], audience: aud })).payload;
  } catch {
    return undefined;
  }
}

/** Descoberta: o Claude lê estes endereços para saber como entrar. Ficam na raiz do site. */
export const wellKnown = new Hono<AppEnv>()
  .get("/.well-known/oauth-protected-resource/*", (c) => c.json(protectedResource(c)))
  .get("/.well-known/oauth-protected-resource", (c) => c.json(protectedResource(c)))
  .get("/.well-known/oauth-authorization-server", (c) => {
    const o = origin(c);
    return c.json({
      issuer: o,
      authorization_endpoint: `${o}/api/oauth/authorize`,
      token_endpoint: `${o}/api/oauth/token`,
      registration_endpoint: `${o}/api/oauth/register`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
    });
  });

const protectedResource = (c: Context<AppEnv>) => ({
  resource: `${origin(c)}/api/mcp`,
  authorization_servers: [origin(c)],
  bearer_methods_supported: ["header"],
});

const authorizeParams = z.object({
  response_type: z.literal("code"),
  client_id: z.string().min(1).max(200),
  redirect_uri: z.string().refine(redirectAllowed, "redirect_uri não permitido"),
  code_challenge: z.string().min(43).max(128),
  code_challenge_method: z.literal("S256"),
  state: z.string().max(512).optional(),
});

const page = (clientId: string, params: unknown) => `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Autorizar o Claude · MealMates</title>
<style>body{font:16px system-ui,sans-serif;background:#12142f;color:#f2f4ff;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
main{background:#1e2150;border:1px solid #333875;border-radius:16px;padding:28px;max-width:360px;text-align:center}
h1{font-size:20px;margin:0 0 8px}p{color:#bcc3ee;margin:0 0 20px;line-height:1.4}#err{color:#ffb4b4;margin-top:16px}</style></head>
<body><main><h1>Autorizar o Claude</h1>
<p>O Claude poderá ver e alterar suas refeições, receitas e peso no MealMates. Entre com a sua conta Google para permitir.</p>
<div id="btn" style="display:flex;justify-content:center"></div><div id="err" role="alert"></div></main>
<script src="https://accounts.google.com/gsi/client" async></script>
<script>
const cfg=${safeJson({ clientId, params })};
function start(){
  if(!window.google){return setTimeout(start,100)}
  google.accounts.id.initialize({client_id:cfg.clientId,callback:async r=>{
    const e=document.getElementById("err");e.textContent="";
    try{
      const res=await fetch("/api/oauth/authorize",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...cfg.params,credential:r.credential})});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||"Não foi possível autorizar");
      location.href=data.redirect;
    }catch(x){e.textContent=x.message}
  }});
  google.accounts.id.renderButton(document.getElementById("btn"),{theme:"filled_blue",size:"large",text:"signin_with"});
}
start();
</script></body></html>`;

export const oauthRoutes = new Hono<AppEnv>()
  // o Claude se cadastra sozinho; só aceitamos endereços de retorno do próprio Claude
  .post("/register", async (c) => {
    noStore(c);
    const body = await c.req.json().catch(() => null);
    const uris: unknown = body?.redirect_uris;
    if (!Array.isArray(uris) || uris.length === 0 || uris.length > 5 || !uris.every(redirectAllowed)) {
      return c.json({ error: "invalid_redirect_uri" }, 400);
    }
    return c.json(
      {
        client_id: crypto.randomUUID(),
        client_name: typeof body.client_name === "string" ? body.client_name.slice(0, 100) : "Claude",
        redirect_uris: uris,
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
      },
      201,
    );
  })
  .get("/authorize", (c) => {
    const parsed = authorizeParams.safeParse(c.req.query());
    if (!parsed.success || !c.env.GOOGLE_CLIENT_ID) return c.text("Pedido de autorização inválido", 400);
    c.header("Cache-Control", "no-store");
    c.header("X-Frame-Options", "DENY");
    c.header("Referrer-Policy", "no-referrer");
    return c.html(page(c.env.GOOGLE_CLIENT_ID, parsed.data));
  })
  .post("/authorize", async (c) => {
    noStore(c);
    const body = await c.req.json().catch(() => null);
    const parsed = authorizeParams.extend({ credential: z.string().min(1).max(5000) }).safeParse(body);
    if (!parsed.success) return c.json({ error: "Pedido de autorização inválido" }, 400);
    const { credential, ...p } = parsed.data;
    const who = await verifyGoogle(c, credential);
    if ("error" in who) return c.json({ error: who.error }, who.status);
    const code = await sign(c, CODE, { email: who.email, cc: p.code_challenge, ru: p.redirect_uri, cid: p.client_id });
    const back = new URL(p.redirect_uri);
    back.searchParams.set("code", code);
    if (p.state) back.searchParams.set("state", p.state);
    return c.json({ redirect: back.toString() });
  })
  .post("/token", async (c) => {
    noStore(c);
    const form = await c.req.parseBody().catch(() => ({}) as Record<string, unknown>);
    const field = (k: string) => (typeof form[k] === "string" ? (form[k] as string) : "");
    const bad = (error: string) => c.json({ error }, 400);

    let email: string;
    if (field("grant_type") === "authorization_code") {
      const claims = await verify(c, field("code"), CODE);
      if (!claims) return bad("invalid_grant");
      if (claims.ru !== field("redirect_uri") || claims.cid !== field("client_id")) return bad("invalid_grant");
      if (!(await pkceMatches(field("code_verifier"), String(claims.cc)))) return bad("invalid_grant");
      email = String(claims.email);
    } else if (field("grant_type") === "refresh_token") {
      const claims = await verify(c, field("refresh_token"), REFRESH);
      if (!claims) return bad("invalid_grant");
      email = String(claims.email);
    } else {
      return bad("unsupported_grant_type");
    }
    // quem sai da lista de convidados perde o acesso do Claude na hora
    if (!isInvited(c, email)) return bad("invalid_grant");

    return c.json({
      access_token: await sign(c, ACCESS, { email }),
      token_type: "Bearer",
      expires_in: TTL[ACCESS],
      refresh_token: await sign(c, REFRESH, { email }),
    });
  });

const today = (c: Context<AppEnv>) =>
  new Date().toLocaleDateString("sv-SE", { timeZone: c.env.APP_TIMEZONE || "America/Sao_Paulo" });

export const mcpRoutes = new Hono<AppEnv>()
  .get("/", (c) => c.text("Use POST", 405, { Allow: "POST" }))
  .post("/", async (c) => {
    const challenge = `Bearer resource_metadata="${origin(c)}/.well-known/oauth-protected-resource"`;
    const denied = () => c.json({ error: "Não autorizado" }, 401, { "WWW-Authenticate": challenge });

    const bearer = /^Bearer (.+)$/.exec(c.req.header("Authorization") ?? "")?.[1];
    const claims = bearer ? await verify(c, bearer, ACCESS) : undefined;
    const email = typeof claims?.email === "string" ? claims.email : "";
    if (!email || !isInvited(c, email)) return denied();
    const db = drizzle(c.env.DB);
    const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.email, email));
    if (!profile) return denied();

    const raw = await c.req.text();
    if (raw.length > 100_000) return c.json({ error: "Pedido grande demais" }, 413);
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return c.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, 400);
    }
    const ctx: Ctx = { db, profileId: profile.id, today: today(c) };
    if (Array.isArray(body)) {
      const out = (await Promise.all(body.slice(0, 20).map((m) => handleRpc(m, tools, ctx, INSTRUCTIONS)))).filter(Boolean);
      return out.length ? c.json(out) : c.body(null, 202);
    }
    const out = await handleRpc(body, tools, ctx, INSTRUCTIONS);
    return out ? c.json(out) : c.body(null, 202);
  });
