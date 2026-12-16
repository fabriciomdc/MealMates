import { zValidator } from "@hono/zod-validator";
import { profiles } from "@mealmates/db";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono, type Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import { z } from "zod";
import type { Env } from "./env.ts";

export type AppEnv = { Bindings: Env; Variables: { profileId: number } };

const COOKIE = "mm_session";
const MAX_AGE = 60 * 60 * 24 * 30;
const DEV_EMAIL = "dev@localhost";
const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export function devAllowed(c: Context<AppEnv>): boolean {
  const host = new URL(c.req.url).hostname;
  return c.env.DEV_BYPASS_AUTH === "true" && (host === "localhost" || host === "127.0.0.1");
}

export function isInvited(c: Context<AppEnv>, email: string): boolean {
  if (email === DEV_EMAIL) return devAllowed(c);
  return (c.env.ALLOWED_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).includes(email);
}

export function sessionKey(c: Context<AppEnv>): Uint8Array | undefined {
  const secret = c.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? new TextEncoder().encode(secret) : undefined;
}

/** Confere o token do Google e se o e-mail foi convidado. */
export async function verifyGoogle(
  c: Context<AppEnv>,
  credential: string,
): Promise<{ email: string; name: string } | { error: string; status: 401 | 403 | 500 }> {
  const audience = c.env.GOOGLE_CLIENT_ID;
  if (!audience) return { error: "Login não configurado no servidor", status: 500 };
  let payload;
  try {
    ({ payload } = await jwtVerify(credential, googleKeys, {
      audience,
      issuer: ["accounts.google.com", "https://accounts.google.com"],
    }));
  } catch {
    return { error: "Não foi possível confirmar sua conta Google", status: 401 };
  }
  const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
  if (!email || payload.email_verified !== true || !isInvited(c, email)) {
    return { error: "Esta conta não foi convidada", status: 403 };
  }
  const name = typeof payload.given_name === "string" ? payload.given_name : email.split("@")[0]!;
  return { email, name };
}

/** Cria o perfil no primeiro acesso e grava o cookie de sessão. */
async function startSession(c: Context<AppEnv>, email: string, name: string) {
  const key = sessionKey(c);
  if (!key) return c.json({ error: "Login não configurado no servidor" }, 500);
  await drizzle(c.env.DB).insert(profiles).values({ email, name: name.slice(0, 120) }).onConflictDoNothing();
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key);
  setCookie(c, COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
    secure: new URL(c.req.url).protocol === "https:",
    maxAge: MAX_AGE,
  });
  return c.json({ ok: true });
}

/** Recusa gravações disparadas por outros sites. */
export const sameOrigin = createMiddleware<AppEnv>(async (c, next) => {
  const site = c.req.header("Sec-Fetch-Site");
  if (c.req.method !== "GET" && site && site !== "same-origin") return c.json({ error: "Origem não permitida" }, 403);
  return next();
});

export const requireSession = createMiddleware<AppEnv>(async (c, next) => {
  const denied = () => c.json({ error: "Não autorizado" }, 401);
  const key = sessionKey(c);
  const token = getCookie(c, COOKIE);
  if (!key || !token) return denied();

  let email: unknown;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (payload.aud) return denied(); // tokens do conector (com aud) não valem como sessão do site
    email = payload.email;
  } catch {
    return denied();
  }
  // quem sai da lista de convidados perde o acesso na hora
  if (typeof email !== "string" || !isInvited(c, email)) return denied();
  const [profile] = await drizzle(c.env.DB).select({ id: profiles.id }).from(profiles).where(eq(profiles.email, email));
  if (!profile) return denied();
  c.set("profileId", profile.id);
  return next();
});

export const authRoutes = new Hono<AppEnv>()
  .get("/config", (c) => c.json({ googleClientId: c.env.GOOGLE_CLIENT_ID ?? "", devLogin: devAllowed(c) }))
  .post("/google", zValidator("json", z.object({ credential: z.string().min(1).max(5000) })), async (c) => {
    const who = await verifyGoogle(c, c.req.valid("json").credential);
    if ("error" in who) return c.json({ error: who.error }, who.status);
    return startSession(c, who.email, who.name);
  })
  .post("/dev", (c) => (devAllowed(c) ? startSession(c, DEV_EMAIL, "Dev") : c.json({ error: "Não encontrado" }, 404)))
  .post("/logout", (c) => {
    deleteCookie(c, COOKIE, { path: "/" });
    return c.json({ ok: true });
  });
