import { Button, NativeSelect, Paper, Text, TextInput, ThemeIcon, Title } from "@mantine/core";
import {
  currentMeal,
  type Entry,
  MEAL_LABELS,
  MEALS,
  type Meal,
  MONTH_PLAN,
  type PlanItem,
  type Profile,
  planPosition,
  type Recipe,
  sumKcal,
  toDateKey,
} from "@mealmates/shared";
import { type FormEvent, type ReactNode, useState } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Avatar } from "../components/avatar.tsx";
import { SwapSheet } from "../components/swap-sheet.tsx";
import { Content, ErrorNote, FormActions, FormModal, Header, Icon, Loading, RoundButton } from "../components/ui.tsx";
import { useDaySwaps } from "../storage.ts";
import { useDesktop } from "../use-desktop.ts";

const RING = 2 * Math.PI * 50;
const kcalText = (n: number) => n.toLocaleString("pt-BR");

export function Today({ profile }: { profile: Profile }) {
  const desktop = useDesktop();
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

  const closeOther = () => setOther(false);
  const savedOther = () => {
    setOther(false);
    entries.reload();
  };

  async function eat(item: PlanItem) {
    if (await save(() => api("/entries", "POST", { date, ...item }))) entries.reload();
  }
  async function remove(id: number) {
    if (await save(() => api(`/entries/${id}`, "DELETE"))) entries.reload();
  }

  return (
    <>
      <Header
        title="Hoje"
        subtitle={now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
        action={
          desktop && (
            <Button variant="white" c="#2a2e68" onClick={() => setOther(true)}>
              + Comi outra coisa
            </Button>
          )
        }
      >
        {!desktop && <Avatar id={profile.avatar} size={56} />}
      </Header>
      <Content>
        <ErrorNote message={entries.error} onRetry={entries.reload} />
        <ErrorNote message={error} />
        {!entries.data ? (
          !entries.error && <Loading />
        ) : (
          <div className="flex flex-col gap-2.5 desk:grid desk:grid-cols-[minmax(0,1fr)_320px] desk:items-start desk:gap-4">
            <div className="flex flex-col gap-3.5 desk:order-2">
              <Paper
                component="section"
                radius={22}
                className="flex items-center gap-4.5 px-4.5 py-3.5 desk:flex-col desk:gap-1.5 desk:p-5 desk:text-center"
              >
                <svg
                  className="flex-none"
                  width={desktop ? 150 : 104}
                  height={desktop ? 150 : 104}
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                >
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" strokeWidth="14" />
                  {total > 0 && (
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="var(--prim)"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray={`${Math.min(total / profile.dailyGoal, 1) * RING} ${RING}`}
                      transform="rotate(-90 60 60)"
                    />
                  )}
                </svg>
                <div>
                  <Text size="13px" c="dimmed">
                    {left >= 0 ? "Ainda restam" : "Passou da meta em"}
                  </Text>
                  <p>
                    <strong className="font-display text-[34px] text-accent">{kcalText(Math.abs(left))}</strong> kcal
                  </p>
                  <Text size="13px" c="dimmed">
                    {kcalText(total)} de {kcalText(profile.dailyGoal)} consumidas
                  </Text>
                </div>
              </Paper>
            </div>

            <div className="flex flex-col gap-2.5">
              {MEALS.map((meal) => {
                if (done.has(meal)) {
                  return list
                    .filter((e) => e.meal === meal)
                    .map((e) => (
                      <MealRow key={e.id} meal={meal} name={e.name} kcal={e.kcal} done>
                        <RoundButton
                          plain
                          icon="close"
                          label={`Remover ${e.name}`}
                          disabled={busy}
                          onClick={() => remove(e.id)}
                        />
                      </MealRow>
                    ));
                }
                const item = suggestion(meal);
                if (meal !== highlight) {
                  return (
                    <MealRow key={meal} meal={meal} name={item.name} kcal={item.kcal}>
                      <RoundButton
                        plain
                        icon="plus"
                        label={`Comi ${item.name}`}
                        disabled={busy}
                        onClick={() => eat(item)}
                      />
                    </MealRow>
                  );
                }
                return (
                  <Paper
                    key={meal}
                    className="flex flex-col gap-2.5 !border-2 !border-prim !bg-soft px-3.5 py-3 desk:flex-row desk:flex-wrap desk:items-center desk:gap-4 desk:p-5"
                  >
                    <div className="flex items-center gap-2.5 desk:flex-[1_1_240px]">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <Text size="13px" c="dimmed">
                          {MEAL_LABELS[meal]} · agora
                        </Text>
                        <Text fw={700} className="!text-sm desk:!text-xl">
                          {item.name}
                        </Text>
                      </div>
                      <Text size="13px" fw={700} c="var(--accent)">
                        {item.kcal} kcal
                      </Text>
                    </div>
                    <div className="grid grid-cols-[2fr_1fr] gap-2 desk:flex">
                      <Button disabled={busy} onClick={() => eat(item)}>
                        Comi isso
                      </Button>
                      <Button variant="default" onClick={() => setSwapping(meal)}>
                        Trocar
                      </Button>
                    </div>
                  </Paper>
                );
              })}

              {!desktop &&
                (other ? (
                  <OtherFood
                    date={date}
                    initialMeal={highlight ?? "lanche"}
                    onClose={closeOther}
                    onSaved={savedOther}
                  />
                ) : (
                  <Button variant="default" className="flex-none" onClick={() => setOther(true)}>
                    + Comi outra coisa
                  </Button>
                ))}
            </div>
          </div>
        )}
        {desktop && other && (
          <FormModal title="Comi outra coisa" onClose={closeOther}>
            <OtherFood
              modal
              date={date}
              initialMeal={highlight ?? "lanche"}
              onClose={closeOther}
              onSaved={savedOther}
            />
          </FormModal>
        )}
        {swapping && (
          <SwapSheet
            meal={swapping}
            current={suggestion(swapping).name}
            onClose={() => setSwapping(undefined)}
            onPick={(item) => {
              setSwaps({ ...swaps, [swapping]: item });
              setSwapping(undefined);
            }}
          />
        )}
      </Content>
    </>
  );
}

function MealRow({
  meal,
  name,
  kcal,
  done,
  children,
}: {
  meal: Meal;
  name: string;
  kcal: number;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <Paper className="flex items-center gap-2.5 px-3.5 py-3 desk:min-h-19 desk:gap-3.5 desk:px-4">
      <ThemeIcon
        size={28}
        radius="xl"
        variant={done ? "filled" : "outline"}
        role={done ? "img" : undefined}
        aria-label={done ? "feito" : undefined}
      >
        {done && <Icon name="check" size={16} />}
      </ThemeIcon>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Text size="13px" c="dimmed">
          {MEAL_LABELS[meal]}
        </Text>
        <Text size="sm" fw={700}>
          {name}
        </Text>
      </div>
      <Text size="13px" fw={700} c="var(--accent)" className="whitespace-nowrap">
        {kcal} kcal
      </Text>
      {children}
    </Paper>
  );
}

type OtherFoodProps = { date: string; initialMeal: Meal; onSaved: () => void; onClose: () => void; modal?: boolean };

function OtherFood({ date, initialMeal, onSaved, onClose, modal }: OtherFoodProps) {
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
