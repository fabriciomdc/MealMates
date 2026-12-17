import { Button, Paper, Text, TextInput, UnstyledButton } from "@mantine/core";
import { MEAL_LABELS, mealAt, RECIPE_CATEGORIES, type Recipe, toDateKey } from "@mealmates/shared";
import { useState } from "react";
import { api, useApi, useSave } from "../api.ts";
import { RecipeArt } from "../components/recipe-art.tsx";
import { photoUrl } from "../components/recipe-photo.tsx";
import { RecipeDetails, recipeSummary } from "../components/recipe-details.tsx";
import { RecipeForm } from "../components/recipe-form.tsx";
import { Choices, Content, ErrorNote, FormModal, Header, Loading, RoundButton } from "../components/ui.tsx";
import { useDesktop } from "../use-desktop.ts";

const FILTERS = ["Todas", ...RECIPE_CATEGORIES] as const;
const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export function Recipes() {
  const desktop = useDesktop();
  const recipes = useApi<Recipe[]>("/recipes");
  const { save, error, busy } = useSave();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todas");
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<number>();
  const [editing, setEditing] = useState(false);
  const [added, setAdded] = useState<{ id: number; message: string }>();

  const selected = recipes.data?.find((r) => r.id === open);
  const closeForm = () => {
    setCreating(false);
    setEditing(false);
  };
  const savedForm = () => {
    closeForm();
    recipes.reload();
  };
  const closeDetails = () => {
    setOpen(undefined);
    setEditing(false);
  };
  const removed = () => {
    closeDetails();
    recipes.reload();
  };

  const form = (creating || (editing && selected)) && (
    <RecipeForm recipe={creating ? undefined : selected} onClose={closeForm} onSaved={savedForm} />
  );
  const details = selected && (
    <RecipeDetails key={selected.id} recipe={selected} onEdit={() => setEditing(true)} onRemoved={removed} />
  );
  const formTitle = creating ? "Nova receita" : "Editar receita";

  if (!desktop && form) {
    return (
      <>
        <Header title={formTitle} />
        <Content narrow>{form}</Content>
      </>
    );
  }

  if (!desktop && selected) {
    return (
      <>
        <Header title={selected.name} subtitle={recipeSummary(selected)}>
          <RoundButton label="Voltar" icon="back" onClick={closeDetails} />
        </Header>
        <Content narrow>{details}</Content>
      </>
    );
  }

  const shown = recipes.data?.filter(
    (r) => (filter === "Todas" || r.category === filter) && plain(r.name).includes(plain(query)),
  );

  const search = (
    <TextInput
      aria-label="Buscar receita"
      type="search"
      placeholder="Buscar receita"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  );

  async function eat(recipe: Recipe) {
    const meal = mealAt(new Date().getHours());
    const body = { date: toDateKey(new Date()), meal, name: recipe.name, kcal: recipe.kcalPerServing };
    if (await save(() => api("/entries", "POST", body)))
      setAdded({ id: recipe.id, message: `${recipe.name} anotado em ${MEAL_LABELS[meal]}.` });
  }

  return (
    <>
      <Header
        title="Receitas"
        subtitle="Calorias estimadas por porção"
        action={
          desktop && (
            <div className="flex items-center gap-2.5">
              <div className="w-[300px]">{search}</div>
              <Button variant="white" c="#2a2e68" onClick={() => setCreating(true)}>
                + Nova receita
              </Button>
            </div>
          )
        }
      />
      <Content>
        {!desktop && search}
        <Choices
          cols={desktop ? 6 : 3}
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => [f, f] as const)}
        />
        <ErrorNote message={recipes.error} onRetry={recipes.reload} />
        <ErrorNote message={error} />
        {added && (
          <Text role="status" size="13px" c="var(--accent)" ta="center">
            {added.message}
          </Text>
        )}
        <div className="grid items-start gap-2.5 desk:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
          {!shown
            ? !recipes.error && <Loading />
            : shown.map((r) => (
                <Paper key={r.id} className="flex flex-col justify-center gap-2.5 px-3.5 py-3 desk:min-h-[90px]">
                  <div className="flex items-center gap-2.5">
                    <RecipeArt name={r.name} photo={photoUrl(r)} />
                    <UnstyledButton
                      className="flex min-h-11 min-w-0 flex-1 flex-col gap-0.5"
                      aria-haspopup="dialog"
                      onClick={() => setOpen(r.id)}
                    >
                      <Text size="sm" fw={700}>
                        {r.name}
                      </Text>
                      <Text size="13px" c="dimmed">
                        {recipeSummary(r)}
                      </Text>
                    </UnstyledButton>
                    <RoundButton
                      disabled={busy}
                      label={`Anotar 1 porção de ${r.name} hoje`}
                      icon={added?.id === r.id ? "check" : "plus"}
                      onClick={() => eat(r)}
                    />
                  </div>
                </Paper>
              ))}
        </div>
        {shown?.length === 0 && (
          <Text c="dimmed" ta="center" p="lg">
            Nenhuma receita encontrada.
          </Text>
        )}
        {!desktop && (
          <Button className="sticky bottom-2.5 mt-auto flex-none" onClick={() => setCreating(true)}>
            + Nova receita
          </Button>
        )}
        {desktop && selected && !form && (
          <FormModal title={selected.name} onClose={closeDetails}>
            <Text size="13px" c="dimmed" mb="sm">
              {recipeSummary(selected)}
            </Text>
            {details}
          </FormModal>
        )}
        {desktop && form && (
          <FormModal title={formTitle} onClose={closeForm}>
            {form}
          </FormModal>
        )}
      </Content>
    </>
  );
}
