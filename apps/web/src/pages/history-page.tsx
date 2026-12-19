import { Paper, Text, UnstyledButton } from "@mantine/core";
import { addDays, type DayTotal, historyDays, historySummary, type Profile, toDateKey } from "@mealmates/shared";
import { useState } from "react";
import { useApi } from "../api.ts";
import { DayEntries } from "../components/day-entries.tsx";
import { br, weekday } from "../components/profile/format.ts";
import { Choices, Content, ErrorNote, Header, Loading } from "../components/ui.tsx";

const PERIODS = [
  [7, "7 dias"],
  [30, "30 dias"],
] as const;
const CHART_HEIGHT = 120;
const kcalText = (n: number) => n.toLocaleString("pt-BR");

export function HistoryPage({ profile }: { profile: Profile }) {
  const goal = profile.dailyGoal;
  const today = toDateKey(new Date());
  const [period, setPeriod] = useState<(typeof PERIODS)[number][0]>(7);
  const [open, setOpen] = useState<string>();
  const history = useApi<DayTotal[]>(`/history?from=${addDays(today, 1 - period)}&to=${today}`);
  const days = historyDays(history.data ?? [], today, period);
  const summary = historySummary(days, goal);
  const highest = Math.max(goal, ...days.map((day) => day.kcal));

  return (
    <>
      <Header title="Histórico" subtitle="O que você comeu a cada dia" />
      <Content narrow>
        <Choices cols={2} value={period} onChange={setPeriod} options={PERIODS} />
        <ErrorNote message={history.error} onRetry={history.reload} />
        {!history.data ? (
          !history.error && <Loading />
        ) : (
          <>
            <dl className="grid grid-cols-3 gap-2">
              {[
                ["Média por dia", summary.logged ? `${kcalText(summary.average)} kcal` : "—"],
                ["Dentro da meta", `${summary.withinGoal} de ${summary.logged}`],
                ["Dias anotados", `${summary.logged} de ${period}`],
              ].map(([label, value]) => (
                <Paper key={label} className="flex flex-col gap-0.5 px-1.5 py-2.5 text-center">
                  <Text component="dt" c="dimmed" size="xs">
                    {label}
                  </Text>
                  <Text component="dd" fw={700} size="15px">
                    {value}
                  </Text>
                </Paper>
              ))}
            </dl>
            <Paper className="flex flex-col gap-2 px-3.5 py-3">
              <Text size="12px" c="dimmed">
                Linha tracejada: meta de {kcalText(goal)} kcal
              </Text>
              <div className="relative" style={{ height: CHART_HEIGHT }} aria-hidden="true">
                <div
                  className="absolute inset-x-0 border-t border-dashed border-muted"
                  style={{ bottom: (goal / highest) * CHART_HEIGHT }}
                />
                <div className="flex h-full items-end gap-1">
                  {[...days].reverse().map((day) => (
                    <span
                      key={day.date}
                      className={`flex-1 rounded-t-md ${day.kcal > goal ? "bg-[var(--error)]" : "bg-prim"}`}
                      style={{ height: (day.kcal / highest) * CHART_HEIGHT }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span>{br(days.at(-1)!.date).slice(0, 5)}</span>
                <span>Hoje</span>
              </div>
            </Paper>
            {days.map((day) => (
              <Paper key={day.date} className="flex flex-col gap-2 px-3.5 py-2">
                <UnstyledButton
                  className="flex min-h-11 items-center justify-between gap-3"
                  aria-expanded={open === day.date}
                  onClick={() => setOpen(open === day.date ? undefined : day.date)}
                >
                  <Text size="sm" fw={700}>
                    {day.date === today ? "Hoje" : weekday(day.date)} · {br(day.date).slice(0, 5)}
                  </Text>
                  <Text size="sm" fw={700} c={day.kcal ? "var(--accent)" : "dimmed"}>
                    {day.kcal ? `${kcalText(day.kcal)} kcal` : "Sem registro"}
                  </Text>
                </UnstyledButton>
                {open === day.date && <DayEntries date={day.date} onChanged={history.reload} />}
              </Paper>
            ))}
          </>
        )}
      </Content>
    </>
  );
}
