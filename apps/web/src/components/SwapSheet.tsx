import { MEAL_LABELS, planOptions, type Meal, type PlanItem, type Recipe } from "@mealmates/shared";
import { useEffect, useRef, useState } from "react";
import { useApi } from "../api.ts";
import { ErrorNote, Icon } from "./ui.tsx";

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

type Props = { meal: Meal; current: string; onPick: (item: PlanItem) => void; onClose: () => void };

/** Escolha do prato que vai substituir a sugestão de uma refeição. */
export function SwapSheet({ meal, current, onPick, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const recipes = useApi<Recipe[]>("/recipes");
  const [query, setQuery] = useState("");
  const [portions, setPortions] = useState(1);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const matches = (name: string) => plain(name).includes(plain(query));
  const saved = recipes.data
    ?.filter((r) => matches(r.name))
    .map((r) => ({ meal, name: portions === 1 ? r.name : `${portions}x ${r.name}`, label: r.name, kcal: r.kcalPerServing * portions }));
  const fromPlan = planOptions(meal).filter((i) => matches(i.name));

  const option = (item: PlanItem, label: string) => (
    <button key={label} className="card row option" aria-current={item.name === current || undefined} onClick={() => onPick(item)}>
      <strong className="grow">{label}</strong>
      <span className="kcal">{item.kcal} kcal</span>
    </button>
  );

  return (
    <dialog ref={dialog} className="sheet" aria-labelledby="swap-title" onClose={onClose}>
      <div className="row">
        <h2 id="swap-title" className="grow">Trocar {MEAL_LABELS[meal].toLowerCase()}</h2>
        <button className="round" aria-label="Fechar" onClick={onClose}><Icon name="close" size={20} /></button>
      </div>
      <input aria-label="Buscar" type="search" placeholder="Buscar" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="options">
        <div className="row">
          <h3 className="grow">Minhas receitas</h3>
          <button className="round" aria-label="Menos uma porção" disabled={portions <= 1} onClick={() => setPortions(portions - 1)}>−</button>
          <span aria-live="polite">{portions} {portions === 1 ? "porção" : "porções"}</span>
          <button className="round" aria-label="Mais uma porção" disabled={portions >= 10} onClick={() => setPortions(portions + 1)}>+</button>
        </div>
        <ErrorNote message={recipes.error} onRetry={recipes.reload} />
        {!saved ? !recipes.error && <p role="status">Carregando…</p> : saved.map(({ label, ...item }) => option(item, label))}
        {saved?.length === 0 && <p className="muted">{query ? "Nenhuma receita com esse nome." : "Você ainda não salvou receitas."}</p>}
        {fromPlan.length > 0 && <h3>Sugestões do plano</h3>}
        {fromPlan.map((item) => option(item, item.name))}
      </div>
    </dialog>
  );
}
