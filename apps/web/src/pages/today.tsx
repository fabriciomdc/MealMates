import { Button, Paper, Text, UnstyledButton } from "@mantine/core";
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
  sumKcal,
  toDateKey,
} from "@mealmates/shared";
import { useState } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Avatar } from "../components/avatar.tsx";
import { DishSheet } from "../components/dish-sheet.tsx";
import { MealRow } from "../components/meal-row.tsx";
import { OtherFood } from "../components/other-food.tsx";
import { RecipeArt } from "../components/recipe-art.tsx";
import { useDishPhotos } from "../components/recipe-photo.tsx";
import { SwapSheet } from "../components/swap-sheet.tsx";
import { Content, ErrorNote, FormModal, Header, Loading, RoundButton } from "../components/ui.tsx";
import { useSwaps } from "../swaps.ts";
import { useDesktop } from "../use-desktop.ts";

const RING = 2 * Math.PI * 50;
const kcalText = (n: number) => n.toLocaleString("pt-BR");

export function Today({ profile }: { profile: Profile }) {
  const desktop = useDesktop();
  const now = new Date();
  const date = toDateKey(now);
  const entries = useApi<Entry[]>(`/entries?date=${date}`);
  const daySwaps = useSwaps("day");
  const photoOf = useDishPhotos();
  const { save, error, busy } = useSave();
  const [other, setOther] = useState(false);
  const [swapping, setSwapping] = useState<Meal>();
  const [viewing, setViewing] = useState<PlanItem>();

  const list = entries.data ?? [];
  const total = sumKcal(list);
  const left = profile.dailyGoal - total;
  const done = new Set(list.map((e) => e.meal));
  const highlight = currentMeal(now.getHours(), done);
  const { week, day } = planPosition(now, profile.planStart);
  const suggestion = (meal: Meal) => daySwaps.of(date)[meal] ?? MONTH_PLAN[week]![day]!.find((i) => i.meal === meal)!;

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
        <ErrorNote message={error || daySwaps.error} />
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
                      <MealRow key={e.id} meal={meal} name={e.name} kcal={e.kcal} done onOpen={() => setViewing(e)} photo={photoOf(e.name)}>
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
                    <MealRow key={meal} meal={meal} name={item.name} kcal={item.kcal} onOpen={() => setViewing(item)} photo={photoOf(item.name)}>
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
                      <RecipeArt name={item.name} photo={photoOf(item.name)} />
                      <UnstyledButton
                        className="flex min-h-11 min-w-0 flex-1 flex-col gap-0.5"
                        aria-haspopup="dialog"
                        onClick={() => setViewing(item)}
                      >
                        <Text size="13px" c="dimmed">
                          {MEAL_LABELS[meal]} · agora
                        </Text>
                        <Text fw={700} className="!text-sm desk:!text-xl">
                          {item.name}
                        </Text>
                        <Text size="12px" c="var(--accent)">
                          Ver receita
                        </Text>
                      </UnstyledButton>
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
        {viewing && (
          <DishSheet
            item={viewing}
            onClose={() => setViewing(undefined)}
            onSwap={
              done.has(viewing.meal)
                ? undefined
                : () => {
                    setSwapping(viewing.meal);
                    setViewing(undefined);
                  }
            }
          />
        )}
        {swapping && (
          <SwapSheet
            meal={swapping}
            current={suggestion(swapping).name}
            onClose={() => setSwapping(undefined)}
            onPick={(item) => {
              void daySwaps.choose(date, [item]);
              setSwapping(undefined);
            }}
          />
        )}
      </Content>
    </>
  );
}
