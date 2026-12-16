import { NativeSelect, Paper, TextInput, Title } from "@mantine/core";
import { MEAL_LABELS, MEALS, type Meal, type Recipe } from "@mealmates/shared";
import { type FormEvent, useState } from "react";
import { api, useApi, useSave } from "../api.ts";
import { ErrorNote, FormActions } from "./ui.tsx";

type OtherFoodProps = { date: string; initialMeal: Meal; onSaved: () => void; onClose: () => void; modal?: boolean };

export function OtherFood({ date, initialMeal, onSaved, onClose, modal }: OtherFoodProps) {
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

  const form = (
    <form className="flex flex-col gap-2.5" onSubmit={add}>
      <NativeSelect
        label="Refeição"
        value={meal}
        onChange={(e) => setMeal(e.target.value as Meal)}
        data={MEALS.map((m) => ({ value: m, label: MEAL_LABELS[m] }))}
      />
      <NativeSelect
        label="Receita"
        value={recipeId}
        onChange={(e) => pick(e.target.value, portions)}
        data={[
          { value: "", label: "Nenhuma, vou digitar" },
          ...(recipes.data ?? []).map((r) => ({ value: String(r.id), label: `${r.name} · ${r.kcalPerServing} kcal` })),
        ]}
      />
      {recipeId && (
        <TextInput
          label="Porções"
          type="number"
          inputMode="decimal"
          min="0.5"
          step="0.5"
          value={portions}
          onChange={(e) => pick(recipeId, e.target.value)}
        />
      )}
      <TextInput
        label="O que você comeu"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        withAsterisk={false}
        maxLength={120}
      />
      <TextInput
        label="Calorias"
        type="number"
        inputMode="numeric"
        min="0"
        max="10000"
        step="1"
        value={kcal}
        onChange={(e) => setKcal(e.target.value)}
        required
        withAsterisk={false}
      />
      <ErrorNote message={error || recipes.error} />
      <FormActions label="Adicionar" busy={busy} onCancel={onClose} />
    </form>
  );

  if (modal) return form;

  return (
    <Paper
      className="flex flex-col gap-2.5 px-3.5 py-3"
      ref={(el: HTMLDivElement | null) => el?.scrollIntoView({ block: "nearest" })}
    >
      <Title order={2} fz={16}>
        Comi outra coisa
      </Title>
      {form}
    </Paper>
  );
}
