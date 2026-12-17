import { entries, profiles, recipes, weights } from "@mealmates/db";
import {
  AVATARS,
  addDays,
  applySwaps,
  entryInput,
  kcalPerServing,
  MEAL_LABELS,
  MEALS,
  MONTH_PLAN,
  planKey,
  planOptions,
  planPosition,
  profileInput,
  RECIPE_CATEGORIES,
  recipeInput,
  SEXES,
  SWAP_SCOPES,
  sumKcal,
  swapInput,
  weightInput,
} from "@mealmates/shared";
import { and, asc, between, desc, eq, ilike, sql } from "drizzle-orm";
import type { Database } from "./database.ts";
import { z } from "zod";
import type { ToolDef } from "./rpc.ts";
import { listSwaps, saveSwaps } from "./swaps.ts";

export type Ctx = { db: Database; profileId: number; today: string };

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use AAAA-MM-DD");
const id = z.number().int().positive();
const ingredientList = z
  .array(z.object({ name: z.string().trim().min(1).max(120), kcal: z.number().int().min(0).max(10000) }))
  .min(1)
  .max(60);
const str = { type: "string" } as const;
const num = { type: "number" } as const;
const dateProp = { type: "string", description: "Data AAAA-MM-DD" } as const;
const mealProp = {
  type: "string",
  enum: [...MEALS],
  description: "cafe, almoco, lanche, jantar ou sobremesa",
} as const;
const ingredientsProp = {
  type: "array",
  description: "Ingredientes com as calorias totais de cada um (não por 100 g)",
  items: { type: "object", properties: { name: str, kcal: num }, required: ["name", "kcal"] },
} as const;
const obj = (properties: Record<string, unknown>, required: string[] = []) => ({
  type: "object",
  properties,
  required,
});

const dayDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y!, m! - 1, day!);
};

async function dayEntries(ctx: Ctx, day: string) {
  return ctx.db
    .select({ id: entries.id, meal: entries.meal, name: entries.name, kcal: entries.kcal })
    .from(entries)
    .where(and(eq(entries.profileId, ctx.profileId), eq(entries.date, day)))
    .orderBy(asc(entries.id));
}

async function getProfile(ctx: Ctx) {
  const [p] = await ctx.db.select().from(profiles).where(eq(profiles.id, ctx.profileId));
  if (!p) throw new Error("Perfil não encontrado");
  return {
    name: p.name,
    dailyGoal: p.dailyGoal,
    age: p.age,
    heightCm: p.heightCm,
    targetKg: p.targetKg,
    activity: p.activity,
    sex: p.sex,
    avatar: p.avatar,
    planStart: p.planStart,
  };
}

function planFor(day: string, start: string | null) {
  const { week, day: weekday } = planPosition(dayDate(day), start);
  return { week, weekday, items: MONTH_PLAN[week]![weekday]! };
}

async function suggestedMenu(ctx: Ctx, day: string) {
  const { planStart } = await getProfile(ctx);
  return applySwaps(planFor(day, planStart).items, await listSwaps(ctx, "day"), day);
}

export const tools: ToolDef<Ctx>[] = [
  {
    name: "get_profile",
    description:
      "Dados do perfil de quem está logado: nome, meta diária de calorias, idade, altura, peso-alvo, sexo, avatar e atividade.",
    inputSchema: obj({}),
    annotations: { readOnlyHint: true },
    run: (_a, ctx) => getProfile(ctx),
  },
  {
    name: "update_profile",
    description:
      "Altera dados do perfil (só os campos enviados). Use para ajustar a meta diária de calorias ou o peso-alvo.",
    inputSchema: obj({
      name: str,
      dailyGoal: { type: "integer", description: "Calorias por dia (1200 a 6000)" },
      age: { type: ["integer", "null"] },
      heightCm: { type: ["integer", "null"] },
      targetKg: { type: ["number", "null"] },
      sex: { type: ["string", "null"], enum: [...SEXES, null] },
      avatar: { type: "string", enum: [...AVATARS] },
      planStart: { type: ["string", "null"], description: "Data AAAA-MM-DD em que começa a semana 1 do plano" },
      activity: { type: ["string", "null"], enum: ["sedentario", "leve", "moderado", null] },
    }),
    annotations: { idempotentHint: true },
    run: async (args, ctx) => {
      const patch = profileInput.partial().parse(args);
      if (Object.keys(patch).length) await ctx.db.update(profiles).set(patch).where(eq(profiles.id, ctx.profileId));
      return getProfile(ctx);
    },
  },
  {
    name: "get_day",
    description:
      "Refeições registradas em um dia (items), o cardápio sugerido na tela Hoje (suggested), o total comido e quanto falta para a meta. Sem data, usa hoje.",
    inputSchema: obj({ date: dateProp }),
    annotations: { readOnlyHint: true },
    run: async (args, ctx) => {
      const day = z.object({ date: date.optional() }).parse(args).date ?? ctx.today;
      const items = await dayEntries(ctx, day);
      const { dailyGoal } = await getProfile(ctx);
      return {
        date: day,
        items,
        suggested: await suggestedMenu(ctx, day),
        totalKcal: sumKcal(items),
        dailyGoal,
        remainingKcal: dailyGoal - sumKcal(items),
      };
    },
  },
  {
    name: "add_entry",
    description: "Registra o que foi comido em uma refeição (nome e calorias estimadas). Use para preencher o dia.",
    inputSchema: obj({ date: dateProp, meal: mealProp, name: str, kcal: { type: "integer" } }, [
      "meal",
      "name",
      "kcal",
    ]),
    run: async (args, ctx) => {
      const input = entryInput.extend({ date: date.optional() }).parse(args);
      const row = { ...input, date: input.date ?? ctx.today, profileId: ctx.profileId };
      const [saved] = await ctx.db.insert(entries).values(row).returning({ id: entries.id });
      return { ok: true, id: saved?.id, ...input, date: row.date };
    },
  },
  {
    name: "delete_entry",
    description: "Apaga um registro de refeição pelo id (veja os ids em get_day).",
    inputSchema: obj({ id: { type: "integer" } }, ["id"]),
    annotations: { destructiveHint: true },
    run: async (args, ctx) => {
      const { id: entryId } = z.object({ id }).parse(args);
      await ctx.db.delete(entries).where(and(eq(entries.id, entryId), eq(entries.profileId, ctx.profileId)));
      return { ok: true };
    },
  },
  {
    name: "get_history",
    description: "Total de calorias por dia em um período (máximo de 92 dias).",
    inputSchema: obj({ from: dateProp, to: dateProp }, ["from", "to"]),
    annotations: { readOnlyHint: true },
    run: async (args, ctx) => {
      const q = z
        .object({ from: date, to: date })
        .refine((r) => r.from <= r.to && addDays(r.from, 92) >= r.to, "período inválido")
        .parse(args);
      return ctx.db
        .select({ date: entries.date, kcal: sql<number>`sum(${entries.kcal})::int` })
        .from(entries)
        .where(and(eq(entries.profileId, ctx.profileId), between(entries.date, q.from, q.to)))
        .groupBy(entries.date)
        .orderBy(desc(entries.date));
    },
  },
  {
    name: "get_weights",
    description: "Últimos 30 registros de peso (kg), do mais novo para o mais antigo.",
    inputSchema: obj({}),
    annotations: { readOnlyHint: true },
    run: (_a, ctx) =>
      ctx.db
        .select({ date: weights.date, kg: weights.kg })
        .from(weights)
        .where(eq(weights.profileId, ctx.profileId))
        .orderBy(desc(weights.date))
        .limit(30),
  },
  {
    name: "log_weight",
    description: "Registra o peso do dia (substitui o registro da mesma data).",
    inputSchema: obj({ date: dateProp, kg: num }, ["kg"]),
    annotations: { idempotentHint: true },
    run: async (args, ctx) => {
      const input = weightInput.extend({ date: date.optional() }).parse(args);
      const row = { kg: input.kg, date: input.date ?? ctx.today, profileId: ctx.profileId };
      await ctx.db
        .insert(weights)
        .values(row)
        .onConflictDoUpdate({ target: [weights.profileId, weights.date], set: { kg: row.kg } });
      return { ok: true, ...row };
    },
  },
  {
    name: "list_recipes",
    description:
      "Receitas salvas (compartilhadas entre as contas), com calorias por porção. Pode filtrar por categoria ou nome.",
    inputSchema: obj({ category: { type: "string", enum: [...RECIPE_CATEGORIES] }, search: str }),
    annotations: { readOnlyHint: true },
    run: async (args, ctx) => {
      const q = z
        .object({ category: z.enum(RECIPE_CATEGORIES).optional(), search: z.string().max(80).optional() })
        .parse(args);
      const filters = [
        q.category ? eq(recipes.category, q.category) : undefined,
        q.search ? ilike(recipes.name, `%${q.search}%`) : undefined,
      ];
      return ctx.db
        .select()
        .from(recipes)
        .where(and(...filters))
        .orderBy(asc(recipes.name));
    },
  },
  {
    name: "save_recipe",
    description:
      "Cria uma receita. Informe os ingredientes com as calorias totais de cada um (as calorias por porção são calculadas) ou diretamente kcalPerServing.",
    inputSchema: obj(
      {
        name: str,
        category: { type: "string", enum: [...RECIPE_CATEGORIES] },
        servings: { type: "integer" },
        ingredients: ingredientsProp,
        kcalPerServing: { type: "integer" },
      },
      ["name", "category", "servings"],
    ),
    run: async (args, ctx) => {
      const input = recipeInput.parse({ ingredients: [], ...(args as object) });
      const perServing = input.kcalPerServing ?? kcalPerServing(input.ingredients, input.servings);
      const [saved] = await ctx.db
        .insert(recipes)
        .values({ ...input, kcalPerServing: perServing })
        .returning({ id: recipes.id });
      return { ok: true, id: saved?.id, kcalPerServing: perServing };
    },
  },
  {
    name: "update_recipe",
    description:
      "Edita uma receita pelo id, alterando só os campos enviados. A receita é compartilhada. Ao enviar ingredients, envie a lista completa.",
    inputSchema: obj(
      {
        id: { type: "integer" },
        name: str,
        category: { type: "string", enum: [...RECIPE_CATEGORIES] },
        servings: { type: "integer" },
        ingredients: ingredientsProp,
        kcalPerServing: { type: "integer" },
        preparation: { type: ["string", "null"], description: "Modo de preparo" },
        prepMinutes: { type: ["integer", "null"] },
        notes: { type: ["string", "null"], description: "Dicas e observações" },
      },
      ["id"],
    ),
    run: async (args, ctx) => {
      const { id: recipeId, ...patch } = z.object({ id }).passthrough().parse(args);
      const [current] = await ctx.db.select().from(recipes).where(eq(recipes.id, recipeId));
      if (!current) throw new Error("Receita não encontrada");
      const recalculate = patch.ingredients !== undefined || patch.servings !== undefined;
      const input = recipeInput.parse({
        ...current,
        ...patch,
        kcalPerServing: patch.kcalPerServing ?? (recalculate ? undefined : current.kcalPerServing),
      });
      const perServing = input.kcalPerServing ?? kcalPerServing(input.ingredients, input.servings);
      await ctx.db
        .update(recipes)
        .set({ ...input, kcalPerServing: perServing })
        .where(eq(recipes.id, recipeId));
      return { ok: true, id: recipeId, kcalPerServing: perServing };
    },
  },
  {
    name: "swap_meal",
    description:
      "Troca um prato do cardápio. scope=day muda a sugestão da tela Hoje em uma data; scope=plan muda a tela Plano (week 1 a 4, weekday 0=segunda a 6=domingo). Não registra como comido.",
    inputSchema: obj(
      {
        scope: { type: "string", enum: [...SWAP_SCOPES] },
        date: dateProp,
        week: { type: "integer" },
        weekday: { type: "integer" },
        meal: mealProp,
        name: str,
        kcal: { type: "integer" },
      },
      ["scope", "meal", "name", "kcal"],
    ),
    run: async (args, ctx) => {
      const q = z
        .object({
          scope: z.enum(SWAP_SCOPES),
          date: date.optional(),
          week: z.number().int().min(1).max(4).optional(),
          weekday: z.number().int().min(0).max(6).optional(),
        })
        .passthrough()
        .parse(args);
      if (q.scope === "plan" && (q.week === undefined || q.weekday === undefined))
        throw new Error("Informe week e weekday para mudar o plano");
      const key = q.scope === "plan" ? planKey(q.week! - 1, q.weekday!) : (q.date ?? ctx.today);
      const swap = swapInput.parse({ scope: q.scope, key, items: [args] });
      await saveSwaps(ctx, swap.scope, swap.key, swap.items);
      return { ok: true, scope: swap.scope, key: swap.key, ...swap.items[0] };
    },
  },
  {
    name: "delete_recipe",
    description:
      "Apaga uma receita pelo id. A receita é compartilhada, então some para todos. Confirme com o usuário antes.",
    inputSchema: obj({ id: { type: "integer" } }, ["id"]),
    annotations: { destructiveHint: true },
    run: async (args, ctx) => {
      await ctx.db.delete(recipes).where(eq(recipes.id, z.object({ id }).parse(args).id));
      return { ok: true };
    },
  },
  {
    name: "calc_kcal",
    description: "Soma as calorias de uma lista de ingredientes e divide pelas porções. Não grava nada.",
    inputSchema: obj({ ingredients: ingredientsProp, servings: { type: "integer" } }, ["ingredients"]),
    annotations: { readOnlyHint: true },
    run: async (args) => {
      const q = z
        .object({ ingredients: ingredientList, servings: z.number().int().min(1).max(100).default(1) })
        .parse(args);
      return {
        totalKcal: sumKcal(q.ingredients),
        servings: q.servings,
        kcalPerServing: kcalPerServing(q.ingredients, q.servings),
      };
    },
  },
  {
    name: "get_plan",
    description:
      "Plano alimentar de 4 semanas do app para uma data (e os dias seguintes). Mostra café, almoço, lanche, jantar e sobremesa com calorias estimadas. Sem data, começa hoje.",
    inputSchema: obj({ date: dateProp, days: { type: "integer", description: "1 a 7 dias (padrão 1)" } }),
    annotations: { readOnlyHint: true },
    run: async (args, ctx) => {
      const q = z.object({ date: date.optional(), days: z.number().int().min(1).max(7).default(1) }).parse(args);
      const start = q.date ?? ctx.today;
      const swapped = await listSwaps(ctx, "plan");
      const { planStart } = await getProfile(ctx);
      return Array.from({ length: q.days }, (_, i) => {
        const day = addDays(start, i);
        const { week, weekday, items: base } = planFor(day, planStart);
        const items = applySwaps(base, swapped, planKey(week, weekday)).map((item) => ({
          ...item,
          label: MEAL_LABELS[item.meal],
        }));
        return { date: day, week: week + 1, weekday, items, totalKcal: sumKcal(items) };
      });
    },
  },
  {
    name: "list_plan_options",
    description: "Todos os pratos que o plano oferece para uma refeição (usados na troca de prato do app).",
    inputSchema: obj({ meal: mealProp }, ["meal"]),
    annotations: { readOnlyHint: true },
    run: async (args) => planOptions(z.object({ meal: z.enum(MEALS) }).parse(args).meal),
  },
];

export const INSTRUCTIONS =
  "Assistente de dieta e emagrecimento do MealMates. Use as ferramentas para ler o dia, registrar refeições, criar receitas e calcular calorias. " +
  "Calorias são estimativas e o app não substitui orientação de nutricionista ou médico. Antes de apagar algo, confirme com o usuário.";
