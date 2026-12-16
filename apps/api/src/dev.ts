import { PGlite } from "@electric-sql/pglite";
import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/pglite";
import type { Env } from "./env.ts";
import app from "./index.ts";
import { migrate } from "./migrate.ts";

process.loadEnvFile(new URL("../.dev.vars", import.meta.url));

const client = new PGlite(new URL("../.pglite", import.meta.url).pathname);
await migrate({
  run: (sql) => client.exec(sql),
  names: async () => (await client.query<{ name: string }>("SELECT name FROM _migrations")).rows.map((row) => row.name),
});

const env = { ...process.env, DB: drizzle(client) } as unknown as Env;
serve({ fetch: (request) => app.fetch(request, env), port: 8787 });
console.log("API em http://localhost:8787");
