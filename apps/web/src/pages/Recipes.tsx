import { kcalPerServing, type Recipe } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, save, useApi } from "../api.ts";

const NONE: Recipe[] = [];

export function Recipes() {
  const { data: recipes, error, reload } = useApi<Recipe[]>("/recipes", NONE);
  const [name, setName] = useState("");
  const [servings, setServings] = useState("1");
  const [lines, setLines] = useState("");
  const [manual, setManual] = useState("");

  const ingredients = lines.split("\n").flatMap((line) => {
    const match = line.match(/^(.+?)[;:=]\s*(\d+)\s*$/);
    return match ? [{ name: match[1]!.trim(), kcal: Number(match[2]) }] : [];
  });
  const invalid = lines.split("\n").filter((l) => l.trim()).length !== ingredients.length;
  const computed = manual ? Number(manual) : kcalPerServing(ingredients, Number(servings));

  async function add(event: FormEvent) {
    event.preventDefault();
    if (invalid) return alert("Use uma linha por ingrediente, no formato: nome; calorias");
    const body = { name, servings: Number(servings), ingredients, kcalPerServing: manual ? Number(manual) : undefined };
    if (await save(() => api("/recipes", "POST", body))) {
      setName(""); setServings("1"); setLines(""); setManual("");
      reload();
    }
  }

  async function remove(recipe: Recipe) {
    if (!confirm(`Excluir a receita "${recipe.name}"?`)) return;
    if (await save(() => api(`/recipes/${recipe.id}`, "DELETE"))) reload();
  }

  return (
    <>
      <form onSubmit={add}>
        <h2>Nova receita</h2>
        <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
        <label>Rende quantas porções<input type="number" min="1" value={servings} onChange={(e) => setServings(e.target.value)} required /></label>
        <textarea rows={5} placeholder={"Um ingrediente por linha\nfrango; 600\nrequeijão; 200"} value={lines} onChange={(e) => setLines(e.target.value)} />
        <input type="number" min="0" placeholder="Ou calorias por porção (manual)" value={manual} onChange={(e) => setManual(e.target.value)} />
        <p>{computed} kcal por porção</p>
        <button className="primary">Salvar receita</button>
      </form>
      {error && <p className="error">{error}</p>}
      {recipes.map((r) => (
        <section key={r.id} className="row between">
          <span>{r.name}<br /><small>{r.kcalPerServing} kcal · rende {r.servings}</small></span>
          <button onClick={() => remove(r)} aria-label={`Excluir ${r.name}`}>×</button>
        </section>
      ))}
    </>
  );
}
