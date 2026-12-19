import { Button, Text } from "@mantine/core";
import { type Entry, MEAL_LABELS, MEALS } from "@mealmates/shared";
import { useState } from "react";
import { api, useApi, useSave } from "../api.ts";
import { OtherFood } from "./other-food.tsx";
import { ErrorNote, FormModal, Loading, RoundButton } from "./ui.tsx";

export function DayEntries({ date, onChanged }: { date: string; onChanged: () => void }) {
  const entries = useApi<Entry[]>(`/entries?date=${date}`);
  const { save, error, busy } = useSave();
  const [adding, setAdding] = useState(false);

  const changed = () => {
    entries.reload();
    onChanged();
  };

  async function remove(id: number) {
    if (await save(() => api(`/entries/${id}`, "DELETE"))) changed();
  }

  const sorted = [...(entries.data ?? [])].sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal));

  return (
    <div className="flex flex-col gap-1 border-t border-line pt-2">
      <ErrorNote message={entries.error} onRetry={entries.reload} />
      <ErrorNote message={error} />
      {!entries.data && !entries.error && <Loading />}
      {entries.data && !sorted.length && (
        <Text size="13px" c="dimmed">
          Nada anotado neste dia.
        </Text>
      )}
      {sorted.map((entry) => (
        <div key={entry.id} className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <Text size="12px" c="dimmed">
              {MEAL_LABELS[entry.meal]} · {entry.kcal} kcal
            </Text>
            <Text size="sm">{entry.name}</Text>
          </div>
          <RoundButton plain icon="close" label={`Remover ${entry.name}`} disabled={busy} onClick={() => remove(entry.id)} />
        </div>
      ))}
      <Button variant="default" className="mt-1 flex-none" onClick={() => setAdding(true)}>
        + Adicionar neste dia
      </Button>
      {adding && (
        <FormModal title="Adicionar neste dia" onClose={() => setAdding(false)}>
          <OtherFood
            modal
            date={date}
            initialMeal="almoco"
            onClose={() => setAdding(false)}
            onSaved={() => {
              setAdding(false);
              changed();
            }}
          />
        </FormModal>
      )}
    </div>
  );
}
