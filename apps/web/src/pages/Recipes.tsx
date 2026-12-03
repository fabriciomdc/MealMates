import { Button, NativeSelect, Paper, Text, Textarea, TextInput, UnstyledButton } from "@mantine/core";
import { kcalPerServing, mealAt, MEAL_LABELS, RECIPE_CATEGORIES, toDateKey, type Recipe, type RecipeCategory } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Choices, Content, ErrorNote, FormActions, FormModal, Header, Loading, RoundButton, Rows } from "../components/ui.tsx";
import { useDesktop } from "../use-desktop.ts";

const FILTERS = ["Todas", ...RECIPE_CATEGORIES] as const;
const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function Recipes() {
  const desktop = useDesktop();
  const recipes = useApi<Recipe[]>("/recipes");
  const { save, error, busy } = useSave();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todas");
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<number>();
  const [confirming, setConfirming] = useState(false);
  const [added, setAdded] = useState<{ id: number; message: string }>();

  const closeNew = () => setCreating(false);
  const savedNew = () => { setCreating(false); recipes.reload(); };

  if (creating && !desktop) return <NewRecipe onClose={closeNew} onSaved={savedNew} />;

  const shown = recipes.data?.filter((r) => (filter === "Todas" || r.category === filter) && plain(r.name).includes(plain(query)));

  const search = <TextInput aria-label="Buscar receita" type="search" placeholder="Buscar receita" value={query} onChange={(e) => setQuery(e.target.value)} />;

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
      <Header title="Receitas" subtitle="Calorias estimadas por porção" action={desktop && (
        <div className="flex items-center gap-2.5">
          <div className="w-[300px]">{search}</div>
          <Button variant="white" c="#2a2e68" onClick={() => setCreating(true)}>+ Nova receita</Button>
        </div>
      )} />
      <Content>
        {!desktop && search}
        <Choices cols={desktop ? 6 : 3} value={filter} onChange={setFilter} options={FILTERS.map((f) => [f, f] as const)} />
        <ErrorNote message={recipes.error} onRetry={recipes.reload} />
        <ErrorNote message={error} />
        {added && <Text role="status" size="13px" c="var(--accent)" ta="center">{added.message}</Text>}
        <div className="grid items-start gap-2.5 desk:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
          {!shown ? !recipes.error && <Loading /> : shown.map((r) => (
            <Paper key={r.id} className="flex flex-col justify-center gap-2.5 px-3.5 py-3 desk:min-h-[90px]">
              <div className="flex items-center gap-2.5">
                <UnstyledButton className="flex min-h-11 min-w-0 flex-1 flex-col gap-0.5" aria-expanded={open === r.id} onClick={() => { setOpen(open === r.id ? undefined : r.id); setConfirming(false); }}>
                  <Text size="sm" fw={700}>{r.name}</Text>
                  <Text size="13px" c="dimmed">{r.kcalPerServing} kcal · rende {r.servings}</Text>
                </UnstyledButton>
                <RoundButton disabled={busy} label={`Anotar 1 porção de ${r.name} hoje`} icon={added?.id === r.id ? "check" : "plus"} onClick={() => eat(r)} />
              </div>
              {open === r.id && (
                <>
                  {r.ingredients.length > 0
                    ? <Rows rows={r.ingredients.map((i) => [i.name, `${i.kcal} kcal`])} />
                    : <Text size="13px" c="dimmed">Sem ingredientes cadastrados.</Text>}
                  <Button variant="transparent" c="var(--accent)" td="underline" disabled={busy} onClick={() => (confirming ? remove(r.id) : setConfirming(true))}>
                    {confirming ? "Toque de novo para excluir" : "Excluir receita"}
                  </Button>
                </>
              )}
            </Paper>
          ))}
        </div>
        {shown?.length === 0 && <Text c="dimmed" ta="center" p="lg">Nenhuma receita encontrada.</Text>}
        {!desktop && <Button className="sticky bottom-2.5 mt-auto flex-none" onClick={() => setCreating(true)}>+ Nova receita</Button>}
        {desktop && creating && (
          <FormModal title="Nova receita" onClose={closeNew}>
            <NewRecipe modal onClose={closeNew} onSaved={savedNew} />
          </FormModal>
        )}
      </Content>
    </>
  );
}

function NewRecipe({ onSaved, onClose, modal }: { onSaved: () => void; onClose: () => void; modal?: boolean }) {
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

  const form = (
    <form className="flex flex-col gap-2.5" onSubmit={add}>
      <TextInput label="Nome" value={name} onChange={(e) => setName(e.target.value)} required withAsterisk={false} maxLength={120} placeholder="Ex.: Panqueca de maçã" />
      <div className="flex flex-col gap-2.5 desk:grid desk:grid-cols-2">
        <NativeSelect label="Categoria" value={category} onChange={(e) => setCategory(e.target.value as RecipeCategory)} data={[...RECIPE_CATEGORIES]} />
        <TextInput label="Rende quantas porções" type="number" inputMode="numeric" min="1" max="100" value={servings} onChange={(e) => setServings(e.target.value)} required withAsterisk={false} />
      </div>
      <Textarea label="Ingredientes, um por linha" rows={5} value={lines} onChange={(e) => setLines(e.target.value)} placeholder={"frango; 600\nrequeijão; 200"} />
      <TextInput label="Ou calorias por porção" type="number" inputMode="numeric" min="0" max="10000" value={manual} onChange={(e) => setManual(e.target.value)} />
      <ErrorNote message={invalid ? "Escreva cada ingrediente como “nome; calorias” ou informe as calorias por porção." : error} />
      <FormActions label="Salvar receita" busy={busy} onCancel={onClose} />
    </form>
  );

  if (modal) return form;

  return (
    <>
      <Header title="Nova receita" subtitle={`${computed} kcal por porção`} />
      <Content narrow>{form}</Content>
    </>
  );
}
