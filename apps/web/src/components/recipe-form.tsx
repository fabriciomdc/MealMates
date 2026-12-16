import { NativeSelect, Textarea, TextInput } from "@mantine/core";
import { kcalPerServing, RECIPE_CATEGORIES, type Recipe, type RecipeCategory } from "@mealmates/shared";
import { type FormEvent, useState } from "react";
import { api, useSave } from "../api.ts";
import { ErrorNote, FormActions } from "./ui.tsx";

type RecipeFormProps = { recipe?: Recipe; onSaved: () => void; onClose: () => void };

const typedKcal = (recipe?: Recipe) =>
  recipe &&
  (!recipe.ingredients.length || kcalPerServing(recipe.ingredients, recipe.servings) !== recipe.kcalPerServing)
    ? String(recipe.kcalPerServing)
    : "";

export function RecipeForm({ recipe, onSaved, onClose }: RecipeFormProps) {
  const { save, error, busy } = useSave();
  const [name, setName] = useState(recipe?.name ?? "");
  const [category, setCategory] = useState<RecipeCategory>(recipe?.category ?? "Pratos");
  const [servings, setServings] = useState(String(recipe?.servings ?? 1));
  const [lines, setLines] = useState(recipe?.ingredients.map((i) => `${i.name}; ${i.kcal}`).join("\n") ?? "");
  const [manual, setManual] = useState(typedKcal(recipe));
  const [preparation, setPreparation] = useState(recipe?.preparation ?? "");
  const [prepMinutes, setPrepMinutes] = useState(String(recipe?.prepMinutes ?? ""));
  const [notes, setNotes] = useState(recipe?.notes ?? "");
  const [invalid, setInvalid] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const filled = lines.split("\n").filter((l) => l.trim());
    const ingredients = filled.flatMap((line) => {
      const match = line.match(/^(.+?)[;:=]\s*(\d+)\s*$/);
      return match ? [{ name: match[1]!.trim(), kcal: Number(match[2]) }] : [];
    });
    const bad = filled.length !== ingredients.length || (!manual && !ingredients.length);
    setInvalid(bad);
    if (bad) return;
    const body = {
      name,
      category,
      servings: Number(servings),
      ingredients,
      kcalPerServing: manual ? Number(manual) : undefined,
      preparation: preparation.trim() || null,
      prepMinutes: prepMinutes ? Number(prepMinutes) : null,
      notes: notes.trim() || null,
    };
    if (await save(() => (recipe ? api(`/recipes/${recipe.id}`, "PUT", body) : api("/recipes", "POST", body))))
      onSaved();
  }

  return (
    <form className="flex flex-col gap-2.5" onSubmit={submit}>
      <TextInput
        label="Nome"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        withAsterisk={false}
        maxLength={120}
        placeholder="Ex.: Panqueca de maçã"
      />
      <div className="flex flex-col gap-2.5 desk:grid desk:grid-cols-3">
        <NativeSelect
          label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value as RecipeCategory)}
          data={[...RECIPE_CATEGORIES]}
        />
        <TextInput
          label="Porções"
          type="number"
          inputMode="numeric"
          min="1"
          max="100"
          value={servings}
          onChange={(e) => setServings(e.target.value)}
          required
          withAsterisk={false}
        />
        <TextInput
          label="Tempo (min)"
          type="number"
          inputMode="numeric"
          min="1"
          max="1440"
          value={prepMinutes}
          onChange={(e) => setPrepMinutes(e.target.value)}
        />
      </div>
      <Textarea
        label="Ingredientes, um por linha"
        rows={5}
        value={lines}
        onChange={(e) => setLines(e.target.value)}
        placeholder={"frango; 600\nrequeijão; 200"}
      />
      <TextInput
        label="Ou calorias por porção"
        type="number"
        inputMode="numeric"
        min="0"
        max="10000"
        value={manual}
        onChange={(e) => setManual(e.target.value)}
      />
      <Textarea
        label="Modo de preparo"
        autosize
        minRows={4}
        maxRows={12}
        maxLength={5000}
        value={preparation}
        onChange={(e) => setPreparation(e.target.value)}
        placeholder={"Um passo por linha"}
      />
      <Textarea
        label="Dicas e observações"
        autosize
        minRows={2}
        maxRows={6}
        maxLength={1000}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Substituições, como guardar..."
      />
      <ErrorNote
        message={invalid ? "Escreva cada ingrediente como “nome; calorias” ou informe as calorias por porção." : error}
      />
      <FormActions label="Salvar receita" busy={busy} onCancel={onClose} />
    </form>
  );
}
