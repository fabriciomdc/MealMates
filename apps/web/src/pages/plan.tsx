import { Button, Paper, Text, Title, UnstyledButton } from "@mantine/core";
import {
  applySwaps,
  MEAL_LABELS,
  type Meal,
  MONTH_PLAN,
  planKey,
  planPosition,
  PORTIONS,
  prepWeek,
  type Profile,
  sumKcal,
  toDateKey,
} from "@mealmates/shared";
import { useState } from "react";
import { PlanStart } from "../components/plan-start.tsx";
import { PrepCard } from "../components/prep-card.tsx";
import { DishSheet } from "../components/dish-sheet.tsx";
import { RecipeArt } from "../components/recipe-art.tsx";
import { useDishPhotos } from "../components/recipe-photo.tsx";
import { SwapSheet } from "../components/swap-sheet.tsx";
import { Choices, Content, ErrorNote, Header, RoundButton } from "../components/ui.tsx";
import { useSwaps } from "../swaps.ts";
import { useDesktop } from "../use-desktop.ts";

const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const NAMES = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

export function Plan({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const goal = profile.dailyGoal;
  const desktop = useDesktop();
  const now = new Date();
  const [{ week, day }, setPosition] = useState(() => planPosition(now, profile.planStart));
  const planSwaps = useSwaps("plan");
  const daySwaps = useSwaps("day");
  const photoOf = useDishPhotos();
  const days = DAYS.map((_, index) => applySwaps(MONTH_PLAN[week]![index]!, planSwaps.list, planKey(week, index)));
  const date = toDateKey(now);
  const today = daySwaps.of(date);
  const items = days[day]!;
  const [swapping, setSwapping] = useState<Meal>();
  const [viewing, setViewing] = useState<Meal>();
  const used = items.every((i) => today[i.meal]?.name === i.name);
  const apply = () => void daySwaps.choose(date, items);
  const current = planPosition(now, profile.planStart);
  const isToday = week === current.week && day === current.day;
  const applyLabel = isToday ? "Usar o cardápio de hoje" : `Usar o cardápio de ${NAMES[day]!.toLowerCase()} hoje`;

  return (
    <>
      <Header
        title="Plano do mês"
        subtitle={`4 semanas · sua meta: ${goal.toLocaleString("pt-BR")} kcal por dia`}
        action={
          desktop && (
            <Button variant="white" c="#2a2e68" disabled={used} onClick={apply}>
              {used ? "Cardápio de hoje definido" : applyLabel}
            </Button>
          )
        }
      />
      <Content>
        <ErrorNote message={planSwaps.error || daySwaps.error} />
        <PlanStart
          profile={profile}
          onSaved={(start) => {
            setPosition(planPosition(now, start));
            onSaved();
          }}
        />
        <PrepCard key={prepWeek(week, current)} week={prepWeek(week, current)} />
        {desktop ? (
          <>
            <div className="flex gap-2">
              {MONTH_PLAN.map((_, i) => (
                <Button
                  key={i}
                  variant={i === week ? "filled" : "default"}
                  c={i === week ? "white" : "var(--mantine-color-text)"}
                  bd={i === week ? "1px solid var(--prim)" : "1px solid var(--line)"}
                  h={44}
                  radius={14}
                  aria-pressed={i === week}
                  onClick={() => setPosition({ week: i, day })}
                >
                  Semana {i + 1}
                </Button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <div className="grid min-w-[900px] grid-cols-7 gap-2">
                {days.map((meals, index) => (
                  <div
                    key={index}
                    className={`flex flex-col gap-2 rounded-[18px] p-2 ${index === day ? "bg-soft" : ""}`}
                  >
                    <UnstyledButton
                      className="flex flex-col items-center rounded-xl"
                      aria-pressed={index === day}
                      onClick={() => setPosition({ week, day: index })}
                    >
                      <strong>{NAMES[index]}</strong>
                      <span className="text-xs text-muted">{sumKcal(meals).toLocaleString("pt-BR")} kcal</span>
                    </UnstyledButton>
                    {meals.map((item) => (
                      <UnstyledButton
                        key={item.meal}
                        aria-label={`Ver ${MEAL_LABELS[item.meal]} de ${NAMES[index]}: ${item.name}`}
                        className="flex h-36 flex-col justify-between gap-1 overflow-hidden rounded-[14px] border border-line bg-card p-2"
                        onClick={() => {
                          setPosition({ week, day: index });
                          setViewing(item.meal);
                        }}
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span className="text-[11px] text-muted">{MEAL_LABELS[item.meal]}</span>
                          <RecipeArt name={item.name} size={32} photo={photoOf(item.name)} />
                        </span>
                        <span className="line-clamp-3 text-xs leading-tight font-semibold">{item.name}</span>
                        <span className="text-xs font-bold text-accent">{item.kcal} kcal</span>
                      </UnstyledButton>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <Text size="13px" c="dimmed">
              Clique em um prato para ver a receita ou trocar. Clique no dia para escolher o cardápio a usar hoje.
            </Text>
          </>
        ) : (
          <>
            <Choices
              cols={4}
              value={week}
              onChange={(w) => setPosition({ week: w, day })}
              options={MONTH_PLAN.map((_, i) => [i, `Sem. ${i + 1}`] as const)}
            />
            <Choices
              cols={7}
              value={day}
              onChange={(d) => setPosition({ week, day: d })}
              options={DAYS.map((d, i) => [i, d] as const)}
            />
            <div className="flex items-center justify-between px-0.5 py-1">
              <Title order={2} fz={16}>
                {NAMES[day]}
              </Title>
              <Text size="sm" c="dimmed">
                <Text span fz={22} fw={700} c="var(--accent)">
                  {sumKcal(items).toLocaleString("pt-BR")}
                </Text>{" "}
                kcal
              </Text>
            </div>
            <div className="grid items-start gap-2.5 ">
              {items.map((item) => (
                <Paper key={item.meal} className="flex items-center gap-2.5 px-3.5 py-3">
                  <RecipeArt name={item.name} size={48} photo={photoOf(item.name)} />
                  <UnstyledButton
                    className="flex min-h-11 min-w-0 flex-1 flex-col gap-0.5"
                    aria-haspopup="dialog"
                    onClick={() => setViewing(item.meal)}
                  >
                    <Text size="13px" c="dimmed">
                      {MEAL_LABELS[item.meal]} · {item.kcal} kcal
                    </Text>
                    <Text size="sm" fw={700}>
                      {item.name}
                    </Text>
                    {PORTIONS[item.name] && (
                      <Text size="12px" c="dimmed">
                        Porção: {PORTIONS[item.name]}
                      </Text>
                    )}
                  </UnstyledButton>
                  <RoundButton
                    label={`Trocar ${MEAL_LABELS[item.meal]}`}
                    icon="swap"
                    onClick={() => setSwapping(item.meal)}
                  />
                </Paper>
              ))}
            </div>
            <Button className="flex-none" disabled={used} onClick={apply}>
              {used ? "Cardápio de hoje definido" : "Usar este cardápio hoje"}
            </Button>
          </>
        )}
        {viewing && (
          <DishSheet
            item={items.find((i) => i.meal === viewing)!}
            onClose={() => setViewing(undefined)}
            onSwap={() => {
              setSwapping(viewing);
              setViewing(undefined);
            }}
          />
        )}
        {swapping && (
          <SwapSheet
            meal={swapping}
            current={items.find((i) => i.meal === swapping)!.name}
            onClose={() => setSwapping(undefined)}
            onPick={(item) => {
              void planSwaps.choose(planKey(week, day), [item]);
              setSwapping(undefined);
            }}
          />
        )}
      </Content>
    </>
  );
}
