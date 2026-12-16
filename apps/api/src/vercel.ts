import { getRequestListener } from "@hono/node-server";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import type { Env } from "./env.ts";
import app from "./index.ts";

let env: Env | undefined;

function environment(): Env {
  env ??= { ...process.env, DB: drizzle(neon(process.env.DATABASE_URL!)) } as unknown as Env;
  return env;
}

export default getRequestListener((request) => {
  const url = new URL(request.url);
  if (request.headers.get("x-forwarded-proto") === "https") url.protocol = "https:";
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const forwarded = new Request(url, {
    method: request.method,
    headers: request.headers,
    ...(hasBody ? { body: request.body, duplex: "half" } : {}),
  } as RequestInit);
  return app.fetch(forwarded, environment());
});
