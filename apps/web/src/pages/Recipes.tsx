import { kcalPerServing, mealAt, MEAL_LABELS, RECIPE_CATEGORIES, toDateKey, type Recipe, type RecipeCategory } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, useApi, useSave } from "../api.ts";
import { ErrorNote, Header, Icon } from "../components/ui.tsx";

const FILTERS = ["Todas", ...RECIPE_CATEGORIES] as const;
const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function Recipes() {
  const recipes = useApi<Recipe[]>("/recipes");
  const { save, error, busy } = useSave();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todas");
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<number>();
  const [confirming, setConfirming] = useState(false);
  const [added, setAdded] = useState<{ id: number; message: string }>();

  if (creating) return <NewRecipe onClose={() => setCreating(false)} onSaved={() => { setCreating(false); recipes.reload(); }} />;

  const shown = recipes.data?.filter((r) => (filter === "Todas" || r.category === filter) && plain(r.name).includes(plain(query)));

  async function eat(recipe: Recipe) {
    const meal = mealAt(new Date().getHours());
    const body = { date: toDateKey(new Date()), meal, name: recipe.name, kcal: recipe.kcalPerServing };
    if (await save(() => api("/entries", "POST", body))) setAdded({ id: recipe.id, message: `${recipe.name} anotado em ${MEAL_LABELS[meal]}.` });
  }

  async function remove(id: number) {
    if (await save(() => api(`/recipes/${id}`, "DELETE"))) {
      setOpen(undefined);
      recipes.reload();
    }
  }

  return (
    <>
      <Header title="Receitas" subtitle="Calorias estimadas por porção" />
      <div className="content">
        <input aria-label="Buscar receita" type="search" placeholder="Buscar receita" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="grid categories">
          {FILTERS.map((f) => <button key={f} className="chip" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}
        </div>
        <ErrorNote message={recipes.error} onRetry={recipes.reload} />
        <ErrorNote message={error} />
        <p className="notice" role="status">{added?.message}</p>
        <div className="list cards">
          {!shown ? !recipes.error && <p role="status">Carregando…</p> : shown.map((r) => (
            <div key={r.id} className="card">
              <div className="row">
                <button className="grow text" aria-expanded={open === r.id} onClick={() => { setOpen(open === r.id ? undefined : r.id); setConfirming(false); }}>
                  <strong>{r.name}</strong>
                  <small>{r.kcalPerServing} kcal · rende {r.servings}</small>
                </button>
                <button className="round" disabled={busy} aria-label={`Anotar 1 porção de ${r.name} hoje`} onClick={() => eat(r)}>
                  <Icon name={added?.id === r.id ? "check" : "plus"} size={20} />
                </button>
              </div>
              {open === r.id && (
                <>
                  {r.ingredients.length > 0
                    ? <ul>{r.ingredients.map((i, n) => <li key={n}><span>{i.name}</span><span>{i.kcal} kcal</span></li>)}</ul>
                    : <small>Sem ingredientes cadastrados.</small>}
                  <button className="link" disabled={busy} onClick={() => (confirming ? remove(r.id) : setConfirming(true))}>
                    {confirming ? "Toque de novo para excluir" : "Excluir receita"}
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
        {shown?.length === 0 && <p className="muted empty">Nenhuma receita encontrada.</p>}
        <button className="primary sticky" onClick={() => setCreating(true)}>+ Nova receita</button>
      </div>
    </>
  );
}

function NewRecipe({ onSaved, onClose }: { onSaved: () => void; onClose: () => void }) {
  const { save, error, busy } = useSave();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<RecipeCategory>("Pratos");
  const [servings, setServings] = useState("1");
  const [lines, setLines] = useState("");
  const [manual, setManual] = useState("");
  const [invalid, setInvalid] = useState(false);

  const filled = lines.split("\n").filter((l) => l.trim());
  const ingredients = filled.flatMap((line) => {
    const match = line.match(/^(.+?)[;:=]\s*(\d+)\s*$/);
    return match ? [{ name: match[1]!.trim(), kcal: Number(match[2]) }] : [];
  });
  const computed = manual ? Number(manual) : kcalPerServing(ingredients, Number(servings));

  async function add(event: FormEvent) {
    event.preventDefault();
    const bad = filled.length !== ingredients.length || (!manual && !ingredients.length);
    setInvalid(bad);
    if (bad) return;
    const body = { name, category, servings: Number(servings), ingredients, kcalPerServing: manual ? Number(manual) : undefined };
    if (await save(() => api("/recipes", "POST", body))) onSaved();
  }

  return (
    <>
      <Header title="Nova receita" subtitle={`${computed} kcal por porção`} />
      <form className="content narrow" onSubmit={add}>
        <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} placeholder="Ex.: Panqueca de maçã" /></label>
        <label>Categoria
          <select value={category} onChange={(e) => setCategory(e.target.value as RecipeCategory)}>
            {RECIPE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Rende quantas porções<input type="number" inputMode="numeric" min="1" max="100" value={servings} onChange={(e) => setServings(e.target.value)} required /></label>
        <label>Ingredientes, um por linha
          <textarea rows={5} value={lines} onChange={(e) => setLines(e.target.value)} placeholder={"frango; 600\nrequeijão; 200"} />
        </label>
        <label>Ou calorias por porção<input type="number" inputMode="numeric" min="0" max="10000" value={manual} onChange={(e) => setManual(e.target.value)} /></label>
        <ErrorNote message={invalid ? "Escreva cada ingrediente como “nome; calorias” ou informe as calorias por porção." : error} />
        <button className="primary" disabled={busy}>Salvar receita</button>
        <button type="button" className="secondary" onClick={onClose}>Cancelar</button>
      </form>
    </>
  );
}
