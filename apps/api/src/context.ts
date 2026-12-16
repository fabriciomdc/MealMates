import { addDays } from "@mealmates/shared";
import { type Ctx, tools } from "./tools.ts";

function read(ctx: Ctx, name: string, args: Record<string, unknown> = {}) {
  return tools.find((tool) => tool.name === name)!.run(args, ctx);
}

export async function appSnapshot(ctx: Ctx): Promise<string> {
  const [profile, day, plan, history, weights, recipes] = await Promise.all([
    read(ctx, "get_profile"),
    read(ctx, "get_day"),
    read(ctx, "get_plan", { days: 7 }),
    read(ctx, "get_history", { from: addDays(ctx.today, -13), to: ctx.today }),
    read(ctx, "get_weights"),
    read(ctx, "list_recipes"),
  ]);
  const summary = (recipes as { id: number; name: string; category: string; kcalPerServing: number }[]).map(
    ({ id, name, category, kcalPerServing }) => ({ id, name, category, kcalPerServing }),
  );
  return JSON.stringify({ profile, today: day, nextDays: plan, last14Days: history, weights, recipes: summary });
}
