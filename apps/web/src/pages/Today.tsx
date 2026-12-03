import {
  currentMeal, MEAL_LABELS, MEALS, MONTH_PLAN, planPosition, sumKcal, toDateKey,
  type Entry, type Meal, type PlanItem, type Profile, type Recipe,
} from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Avatar } from "../components/Avatar.tsx";
import { SwapSheet } from "../components/SwapSheet.tsx";
import { ErrorNote, Header, Icon } from "../components/ui.tsx";
import { useDaySwaps } from "../storage.ts";

const RING = 2 * Math.PI * 50;
const kcalText = (n: number) => n.toLocaleString("pt-BR");

export function Today({ profile }: { profile: Profile }) {
  const now = new Date();
  const date = toDateKey(now);
  const entries = useApi<Entry[]>(`/entries?date=${date}`);
  const [swaps, setSwaps] = useDaySwaps(date);
  const { save, error, busy } = useSave();
  const [other, setOther] = useState(false);
  const [swapping, setSwapping] = useState<Meal>();

  const list = entries.data ?? [];
  const total = sumKcal(list);
  const left = profile.dailyGoal - total;
  const done = new Set(list.map((e) => e.meal));
  const highlight = currentMeal(now.getHours(), done);
  const { week, day } = planPosition(now);
  const suggestion = (meal: Meal) => swaps[meal] ?? MONTH_PLAN[week]![day]!.find((i) => i.meal === meal)!;

  async function eat(item: PlanItem) {
    if (await save(() => api("/entries", "POST", { date, ...item }))) entries.reload();
  }
  async function remove(id: number) {
    if (await save(() => api(`/entries/${id}`, "DELETE"))) entries.reload();
  }

  return (
    <>
      <Header title="Hoje" subtitle={now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}>
        <Avatar id={profile.avatar} size={56} />
      </Header>
      <div className="content">
        <ErrorNote message={entries.error} onRetry={entries.reload} />
        <ErrorNote message={error} />
        {!entries.data ? !entries.error && <p role="status">Carregando…</p> : (
          <div className="board">
            <section className="card ring">
              <svg width="104" height="104" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" strokeWidth="14" />
                {total > 0 && (
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--prim)" strokeWidth="14" strokeLinecap="round"
                    strokeDasharray={`${Math.min(total / profile.dailyGoal, 1) * RING} ${RING}`} transform="rotate(-90 60 60)" />
                )}
              </svg>
              <div>
                <span className="muted">{left >= 0 ? "Ainda restam" : "Passou da meta em"}</span>
                <p><strong className="big">{kcalText(Math.abs(left))}</strong> kcal</p>
                <span className="muted">{kcalText(total)} de {kcalText(profile.dailyGoal)} consumidas</span>
              </div>
            </section>

            <div className="list">
              {MEALS.map((meal) => {
                if (done.has(meal)) {
                  return list.filter((e) => e.meal === meal).map((e) => (
                    <div key={e.id} className="card row">
                      <span className="mark on" role="img" aria-label="feito"><Icon name="check" size={16} /></span>
                      <div className="grow"><small>{MEAL_LABELS[meal]}</small><strong>{e.name}</strong></div>
                      <span className="kcal">{e.kcal} kcal</span>
                      <button className="plain" disabled={busy} onClick={() => remove(e.id)} aria-label={`Remover ${e.name}`}><Icon name="close" size={18} /></button>
                    </div>
                  ));
                }
                const item = suggestion(meal);
                if (meal !== highlight) {
                  return (
                    <div key={meal} className="card row">
                      <span className="mark" />
                      <div className="grow"><small>{MEAL_LABELS[meal]}</small><strong>{item.name}</strong></div>
                      <span className="kcal">{item.kcal} kcal</span>
                      <button className="plain" disabled={busy} onClick={() => eat(item)} aria-label={`Comi ${item.name}`}><Icon name="plus" size={18} /></button>
                    </div>
                  );
                }
                return (
                  <div key={meal} className="card highlight">
                    <div className="row">
                      <div className="grow"><small>{MEAL_LABELS[meal]} · agora</small><strong>{item.name}</strong></div>
                      <span className="kcal">{item.kcal} kcal</span>
                    </div>
                    <div className="pair">
                      <button className="primary" disabled={busy} onClick={() => eat(item)}>Comi isso</button>
                      <button className="secondary" onClick={() => setSwapping(meal)}>Trocar</button>
                    </div>
                  </div>
                );
              })}

              {other
                ? <OtherFood date={date} initialMeal={highlight ?? "lanche"} onClose={() => setOther(false)} onSaved={() => { setOther(false); entries.reload(); }} />
                : <button className="secondary" onClick={() => setOther(true)}>+ Comi outra coisa</button>}
            </div>
          </div>
        )}
        {swapping && (
          <SwapSheet meal={swapping} current={suggestion(swapping).name} onClose={() => setSwapping(undefined)}
            onPick={(item) => { setSwaps({ ...swaps, [swapping]: item }); setSwapping(undefined); }} />
        )}
      </div>
    </>
  );
}

function OtherFood({ date, initialMeal, onSaved, onClose }: { date: string; initialMeal: Meal; onSaved: () => void; onClose: () => void }) {
  const recipes = useApi<Recipe[]>("/recipes");
  const { save, error, busy } = useSave();
  const [meal, setMeal] = useState(initialMeal);
  const [recipeId, setRecipeId] = useState("");
  const [portions, setPortions] = useState("1");
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");

  function pick(id: string, qty: string) {
    setRecipeId(id);
    setPortions(qty);
    const recipe = recipes.data?.find((r) => String(r.id) === id);
    if (!recipe) return;
    const n = Number(qty) || 0;
    setName(n === 1 ? recipe.name : `${qty}x ${recipe.name}`);
    setKcal(String(Math.round(recipe.kcalPerServing * n)));
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api("/entries", "POST", { date, meal, name, kcal: Number(kcal) }))) onSaved();
  }

  return (
    <form className="card" onSubmit={add} ref={(el) => el?.scrollIntoView({ block: "nearest" })}>
      <h2>Comi outra coisa</h2>
      <label>Refeição
        <select value={meal} onChange={(e) => setMeal(e.target.value as Meal)}>
          {MEALS.map((m) => <option key={m} value={m}>{MEAL_LABELS[m]}</option>)}
        </select>
      </label>
      <label>Receita
        <select value={recipeId} onChange={(e) => pick(e.target.value, portions)}>
          <option value="">Nenhuma, vou digitar</option>
          {recipes.data?.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.kcalPerServing} kcal</option>)}
        </select>
      </label>
      {recipeId && <label>Porções<input type="number" inputMode="decimal" min="0.5" step="0.5" value={portions} onChange={(e) => pick(recipeId, e.target.value)} /></label>}
      <label>O que você comeu<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></label>
      <label>Calorias<input type="number" inputMode="numeric" min="0" max="10000" step="1" value={kcal} onChange={(e) => setKcal(e.target.value)} required /></label>
      <ErrorNote message={error || recipes.error} />
      <button className="primary" disabled={busy}>Adicionar</button>
      <button type="button" className="secondary" onClick={onClose}>Cancelar</button>
    </form>
  );
}
