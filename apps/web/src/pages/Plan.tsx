import { Button, Paper, Text, Title } from "@mantine/core";
import { MEAL_LABELS, MONTH_PLAN, planPosition, sumKcal, toDateKey, type Meal } from "@mealmates/shared";
import { useState } from "react";
import { SwapSheet } from "../components/SwapSheet.tsx";
import { Choices, Content, Header, RoundButton } from "../components/ui.tsx";
import { useDaySwaps, usePlanSwaps } from "../storage.ts";

const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const NAMES = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

export function Plan({ goal }: { goal: number }) {
  const now = new Date();
  const [{ week, day }, setPosition] = useState(() => planPosition(now));
  const [swaps, setSwaps] = usePlanSwaps(week, day);
  const [today, setToday] = useDaySwaps(toDateKey(now));
  const items = MONTH_PLAN[week]![day]!.map((i) => swaps[i.meal] ?? i);
  const [swapping, setSwapping] = useState<Meal>();
  const used = items.every((i) => today[i.meal]?.name === i.name);

  return (
    <>
      <Header title="Plano do mês" subtitle={`4 semanas · sua meta: ${goal.toLocaleString("pt-BR")} kcal por dia`} />
      <Content>
        <Choices cols={4} value={week} onChange={(w) => setPosition({ week: w, day })} options={MONTH_PLAN.map((_, i) => [i, `Sem. ${i + 1}`] as const)} />
        <Choices cols={7} value={day} onChange={(d) => setPosition({ week, day: d })} options={DAYS.map((d, i) => [i, d] as const)} />
        <div className="flex items-center justify-between px-0.5 py-1">
          <Title order={2} fz={16}>{NAMES[day]}</Title>
          <Text size="sm" c="dimmed"><Text span fz={22} fw={700} c="var(--accent)">{sumKcal(items).toLocaleString("pt-BR")}</Text> kcal</Text>
        </div>
        <div className="grid items-start gap-2.5 desk:grid-cols-2">
          {items.map((item) => (
            <Paper key={item.meal} className="flex items-center gap-2.5 px-3.5 py-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Text size="13px" c="dimmed">{MEAL_LABELS[item.meal]} · {item.kcal} kcal</Text>
                <Text size="sm" fw={700}>{item.name}</Text>
              </div>
              <RoundButton label={`Trocar ${MEAL_LABELS[item.meal]}`} icon="swap" onClick={() => setSwapping(item.meal)} />
            </Paper>
          ))}
        </div>
        <Button className="flex-none desk:w-full desk:max-w-90 desk:self-center" disabled={used} onClick={() => setToday(Object.fromEntries(items.map((i) => [i.meal, i])))}>
          {used ? "Cardápio de hoje definido" : "Usar este cardápio hoje"}
        </Button>
        {swapping && (
          <SwapSheet meal={swapping} current={items.find((i) => i.meal === swapping)!.name} onClose={() => setSwapping(undefined)}
            onPick={(item) => { setSwaps({ ...swaps, [swapping]: item }); setSwapping(undefined); }} />
        )}
      </Content>
    </>
  );
}
