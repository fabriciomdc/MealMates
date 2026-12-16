import { Paper, Text, Title } from "@mantine/core";
import { addDays, type DayTotal, toDateKey } from "@mealmates/shared";
import { useApi } from "../../api.ts";
import { ErrorNote, Rows } from "../ui.tsx";
import { br, show, weekday } from "./format.ts";

export function History({ chart }: { chart?: boolean }) {
  const today = toDateKey(new Date());
  const history = useApi<DayTotal[]>(`/history?from=${addDays(today, -6)}&to=${today}`);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index - 6);
    return { date, kcal: history.data?.find((d) => d.date === date)?.kcal ?? 0 };
  });
  const highest = Math.max(1, ...days.map((d) => d.kcal));

  return (
    <Paper component="section" className="flex flex-col gap-2.5 px-3.5 py-3">
      <Title order={2} fz={16}>
        {chart ? "Calorias nos últimos 7 dias" : "Últimos 7 dias"}
      </Title>
      <ErrorNote message={history.error} onRetry={history.reload} />
      {history.data?.length === 0 && (
        <Text size="13px" c="dimmed">
          Nenhum lançamento ainda.
        </Text>
      )}
      {history.data &&
        history.data.length > 0 &&
        (chart ? (
          <ul className="flex h-36 items-end gap-1.5">
            {days.map((d) => (
              <li key={d.date} className="flex flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] text-muted">{d.kcal ? d.kcal.toLocaleString("pt-BR") : "—"}</span>
                <span
                  aria-hidden="true"
                  className="w-6.5 rounded-full bg-prim"
                  style={{ height: (d.kcal / highest) * 96 }}
                />
                <span className="text-xs text-muted">{d.date === today ? "Hoje" : weekday(d.date)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Rows rows={history.data.map((d) => [br(d.date), show(d.kcal, "kcal")])} />
        ))}
    </Paper>
  );
}
