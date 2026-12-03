import { hasAlternative, MEAL_LABELS, MONTH_PLAN, nextAlternative, planPosition, sumKcal, toDateKey } from "@mealmates/shared";
import { useState } from "react";
import { Header, Icon } from "../components/ui.tsx";
import { useDaySwaps, usePlanSwaps } from "../storage.ts";

const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const NAMES = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

export function Plan({ goal }: { goal: number }) {
  const now = new Date();
  const [{ week, day }, setPosition] = useState(() => planPosition(now));
  const [swaps, setSwaps] = usePlanSwaps(week, day);
  const [today, setToday] = useDaySwaps(toDateKey(now));
  const items = MONTH_PLAN[week]![day]!.map((i) => swaps[i.meal] ?? i);
  const used = items.every((i) => today[i.meal]?.name === i.name);

  return (
    <>
      <Header title="Plano do mês" subtitle={`4 semanas · sua meta: ${goal.toLocaleString("pt-BR")} kcal por dia`} />
      <div className="content">
        <div className="grid weeks">
          {MONTH_PLAN.map((_, i) => <button key={i} className="chip" aria-pressed={i === week} onClick={() => setPosition({ week: i, day })}>Sem. {i + 1}</button>)}
        </div>
        <div className="grid days">
          {DAYS.map((d, i) => <button key={d} className="chip" aria-pressed={i === day} onClick={() => setPosition({ week, day: i })}>{d}</button>)}
        </div>
        <div className="row between">
          <h2>{NAMES[day]}</h2>
          <span className="muted"><strong className="total">{sumKcal(items).toLocaleString("pt-BR")}</strong> kcal</span>
        </div>
        {items.map((item) => (
          <div key={item.meal} className="card row">
            <div className="grow"><small>{MEAL_LABELS[item.meal]} · {item.kcal} kcal</small><strong>{item.name}</strong></div>
            {hasAlternative(item.meal) && (
              <button className="round" aria-label={`Trocar ${MEAL_LABELS[item.meal]}`} onClick={() => setSwaps({ ...swaps, [item.meal]: nextAlternative(item) })}>
                <Icon name="swap" size={20} />
              </button>
            )}
          </div>
        ))}
        <button className="primary" disabled={used} onClick={() => setToday(Object.fromEntries(items.map((i) => [i.meal, i])))}>
          {used ? "Cardápio de hoje definido" : "Usar este cardápio hoje"}
        </button>
      </div>
    </>
  );
}
