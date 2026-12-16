import { zValidator } from "@hono/zod-validator";
import { entries, profiles, recipes, weights } from "@mealmates/db";
import {
  entryInput,
  kcalPerServing,
  profileInput,
  recipeInput,
  SWAP_SCOPES,
  swapInput,
  weightInput,
} from "@mealmates/shared";
import { and, asc, between, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Hono } from "hono";
import { secureHeaders } from "hono/secure-headers";
import { z } from "zod";
import { assistantRoutes } from "./assistant.ts";
import { type AppEnv, authRoutes, requireSession, sameOrigin } from "./auth.ts";
import { mcpRoutes, oauthRoutes, wellKnown } from "./oauth.ts";
import { listSwaps, saveSwaps } from "./swaps.ts";

const idParam = zValidator("param", z.object({ id: z.coerce.number().int().positive() }));
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const app = new Hono<AppEnv>().basePath("/api");
app.use("*", secureHeaders({ crossOriginEmbedderPolicy: false }));
app.use("*", sameOrigin);
app.route("/auth", authRoutes);
app.route("/oauth", oauthRoutes);
app.route("/mcp", mcpRoutes);
app.use("*", requireSession);

app.route("/assistant", assistantRoutes);

app.get("/me", async (c) => {
  const [profile] = await drizzle(c.env.DB)
    .select()
    .from(profiles)
    .where(eq(profiles.id, c.get("profileId")));
  return c.json(profile);
});

app.put("/me", zValidator("json", profileInput), async (c) => {
  await drizzle(c.env.DB)
    .update(profiles)
    .set(c.req.valid("json"))
    .where(eq(profiles.id, c.get("profileId")));
  return c.json({ ok: true });
});

app.get("/entries", zValidator("query", z.object({ date })), async (c) => {
  const rows = await drizzle(c.env.DB)
    .select()
    .from(entries)
    .where(and(eq(entries.profileId, c.get("profileId")), eq(entries.date, c.req.valid("query").date)))
    .orderBy(asc(entries.id));
  return c.json(rows);
});

app.post("/entries", zValidator("json", entryInput), async (c) => {
  await drizzle(c.env.DB)
    .insert(entries)
    .values({ ...c.req.valid("json"), profileId: c.get("profileId") });
  return c.json({ ok: true }, 201);
});

app.delete("/entries/:id", idParam, async (c) => {
  await drizzle(c.env.DB)
    .delete(entries)
    .where(and(eq(entries.id, c.req.valid("param").id), eq(entries.profileId, c.get("profileId"))));
  return c.json({ ok: true });
});

app.get("/history", zValidator("query", z.object({ from: date, to: date })), async (c) => {
  const q = c.req.valid("query");
  const rows = await drizzle(c.env.DB)
    .select({ date: entries.date, kcal: sql<number>`sum(${entries.kcal})` })
    .from(entries)
    .where(and(eq(entries.profileId, c.get("profileId")), between(entries.date, q.from, q.to)))
    .groupBy(entries.date)
    .orderBy(desc(entries.date));
  return c.json(rows);
});

app.get("/recipes", async (c) => c.json(await drizzle(c.env.DB).select().from(recipes).orderBy(asc(recipes.name))));

app.post("/recipes", zValidator("json", recipeInput), async (c) => {
  const input = c.req.valid("json");
  await drizzle(c.env.DB)
    .insert(recipes)
    .values({ ...input, kcalPerServing: input.kcalPerServing ?? kcalPerServing(input.ingredients, input.servings) });
  return c.json({ ok: true }, 201);
});

app.put("/recipes/:id", idParam, zValidator("json", recipeInput), async (c) => {
  const input = c.req.valid("json");
  await drizzle(c.env.DB)
    .update(recipes)
    .set({ ...input, kcalPerServing: input.kcalPerServing ?? kcalPerServing(input.ingredients, input.servings) })
    .where(eq(recipes.id, c.req.valid("param").id));
  return c.json({ ok: true });
});

app.delete("/recipes/:id", idParam, async (c) => {
  await drizzle(c.env.DB)
    .delete(recipes)
    .where(eq(recipes.id, c.req.valid("param").id));
  return c.json({ ok: true });
});

app.get("/swaps", zValidator("query", z.object({ scope: z.enum(SWAP_SCOPES) })), async (c) => {
  const owner = { db: drizzle(c.env.DB), profileId: c.get("profileId") };
  return c.json(await listSwaps(owner, c.req.valid("query").scope));
});

app.put("/swaps", zValidator("json", swapInput), async (c) => {
  const { scope, key, items } = c.req.valid("json");
  await saveSwaps({ db: drizzle(c.env.DB), profileId: c.get("profileId") }, scope, key, items);
  return c.json({ ok: true });
});

app.get("/weights", async (c) => {
  const rows = await drizzle(c.env.DB)
    .select()
    .from(weights)
    .where(eq(weights.profileId, c.get("profileId")))
    .orderBy(desc(weights.date))
    .limit(30);
  return c.json(rows);
});

app.post("/weights", zValidator("json", weightInput), async (c) => {
  const input = c.req.valid("json");
  await drizzle(c.env.DB)
    .insert(weights)
    .values({ ...input, profileId: c.get("profileId") })
    .onConflictDoUpdate({ target: [weights.profileId, weights.date], set: { kg: input.kg } });
  return c.json({ ok: true }, 201);
});

const worker = new Hono<AppEnv>();
worker.route("/", wellKnown);
worker.route("/", app);

export default worker;
