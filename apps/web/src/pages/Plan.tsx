import { MEAL_LABELS, MONTH_PLAN, sumKcal, toDateKey, type PlanItem, type Profile } from "@mealmates/shared";
import { useState } from "react";
import { api, save } from "../api.ts";

const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export function Plan({ profile }: { profile: Profile }) {
  const [week, setWeek] = useState(0);
  const [day, setDay] = useState(() => (new Date().getDay() + 6) % 7);
  const [added, setAdded] = useState<string[]>([]);
  const items = MONTH_PLAN[week]![day]!;

  async function eat(item: PlanItem) {
    const key = `${week}-${day}-${item.meal}`;
    const body = { profileId: profile.id, date: toDateKey(new Date()), ...item };
    if (await save(() => api("/entries", "POST", body))) setAdded((a) => [...a, key]);
  }

  return (
    <>
      <div className="row">
        {MONTH_PLAN.map((_, i) => <button key={i} className={i === week ? "chip on" : "chip"} onClick={() => setWeek(i)}>Semana {i + 1}</button>)}
      </div>
      <div className="row">
        {DAYS.map((d, i) => <button key={d} className={i === day ? "chip on" : "chip"} onClick={() => setDay(i)}>{d}</button>)}
      </div>
      <p>Total estimado: <strong>{sumKcal(items)} kcal</strong></p>
      {items.map((item) => {
        const done = added.includes(`${week}-${day}-${item.meal}`);
        return (
          <section key={item.meal}>
            <h2>{MEAL_LABELS[item.meal]}</h2>
            <p>{item.name} · {item.kcal} kcal</p>
            <button className="primary" disabled={done} onClick={() => eat(item)}>{done ? "Lançado hoje ✓" : "Comi isso hoje"}</button>
          </section>
        );
      })}
    </>
  );
}
