import { addDays, MEAL_LABELS, MEALS, remainingKcal, sumKcal, toDateKey, type Entry, type Meal, type Profile, type Recipe } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, save, useApi } from "../api.ts";

const NO_ENTRIES: Entry[] = [];
const NO_RECIPES: Recipe[] = [];

export function Diary({ profile }: { profile: Profile }) {
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const { data: entries, error, reload } = useApi<Entry[]>(`/entries?profileId=${profile.id}&date=${date}`, NO_ENTRIES);
  const { data: recipes } = useApi<Recipe[]>("/recipes", NO_RECIPES);
  const [meal, setMeal] = useState<Meal>("cafe");
  const [name, setName] = useState("");
  const [kcal, setKcal] = useState("");
  const [recipeId, setRecipeId] = useState("");
  const [portions, setPortions] = useState("1");

  const total = sumKcal(entries);
  const left = remainingKcal(profile.dailyGoal, entries);

  function pick(id: string, qty: string) {
    setRecipeId(id);
    setPortions(qty);
    const recipe = recipes.find((r) => String(r.id) === id);
    if (!recipe) return;
    const n = Number(qty) || 0;
    setName(n === 1 ? recipe.name : `${qty}x ${recipe.name}`);
    setKcal(String(Math.round(recipe.kcalPerServing * n)));
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api("/entries", "POST", { profileId: profile.id, date, meal, name, kcal: Number(kcal) }))) {
      setName(""); setKcal(""); setRecipeId(""); setPortions("1");
      reload();
    }
  }

  async function remove(id: number) {
    if (await save(() => api(`/entries/${id}`, "DELETE"))) reload();
  }

  return (
    <>
      <div className="row between">
        <button onClick={() => setDate(addDays(date, -1))} aria-label="Dia anterior">‹</button>
        <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        <button onClick={() => setDate(addDays(date, 1))} aria-label="Próximo dia">›</button>
      </div>
      <section>
        <strong className="big">{total}</strong> de {profile.dailyGoal} kcal
        <progress max={profile.dailyGoal} value={Math.min(total, profile.dailyGoal)} />
        <small>{left >= 0 ? `Faltam ${left} kcal` : `${-left} kcal acima da meta`}</small>
      </section>
      {error && <p className="error">{error}</p>}
      {MEALS.map((m) => {
        const items = entries.filter((e) => e.meal === m);
        return (
          <section key={m}>
            <div className="row between"><h2>{MEAL_LABELS[m]}</h2><span>{sumKcal(items)} kcal</span></div>
            {items.map((e) => (
              <div key={e.id} className="row between item">
                <span>{e.name}</span>
                <span>{e.kcal} <button onClick={() => remove(e.id)} aria-label={`Remover ${e.name}`}>×</button></span>
              </div>
            ))}
          </section>
        );
      })}
      <form onSubmit={add}>
        <h2>Adicionar</h2>
        <select value={meal} onChange={(e) => setMeal(e.target.value as Meal)}>
          {MEALS.map((m) => <option key={m} value={m}>{MEAL_LABELS[m]}</option>)}
        </select>
        <select value={recipeId} onChange={(e) => pick(e.target.value, portions)}>
          <option value="">Lançamento manual</option>
          {recipes.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.kcalPerServing} kcal</option>)}
        </select>
        {recipeId && (
          <label>Porções
            <input type="number" min="0.5" step="0.5" value={portions} onChange={(e) => pick(recipeId, e.target.value)} />
          </label>
        )}
        <input placeholder="O que você comeu" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
        <input type="number" inputMode="numeric" placeholder="Calorias" min="0" step="1" value={kcal} onChange={(e) => setKcal(e.target.value)} required />
        <button className="primary">Adicionar</button>
      </form>
    </>
  );
}
