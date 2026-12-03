import { createMiddleware } from "hono/factory";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { Env } from "./env.ts";

const keySets = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

/** Só aceita requisições com um token válido do Cloudflare Access. */
export const requireAccess = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  const host = new URL(c.req.url).hostname;
  if (c.env.DEV_BYPASS_AUTH === "true" && (host === "localhost" || host === "127.0.0.1")) return next();

  const { ACCESS_TEAM_DOMAIN: domain, ACCESS_AUD: audience } = c.env;
  const token = c.req.header("Cf-Access-Jwt-Assertion");
  if (!domain || !audience || !token) return c.json({ error: "Não autorizado" }, 401);

  const issuer = `https://${domain}`;
  let keys = keySets.get(issuer);
  if (!keys) {
    keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    keySets.set(issuer, keys);
  }
  try {
    await jwtVerify(token, keys, { issuer, audience });
  } catch {
    return c.json({ error: "Não autorizado" }, 401);
  }
  return next();
});
