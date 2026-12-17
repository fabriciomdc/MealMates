import { Button, Paper, Text, TextInput } from "@mantine/core";
import type { Profile } from "@mealmates/shared";
import { type FormEvent, useState } from "react";
import { api, useSave } from "../api.ts";
import { ErrorNote } from "./ui.tsx";

export function PlanStart({ profile, onSaved }: { profile: Profile; onSaved: (start: string | null) => void }) {
  const { save, error, busy } = useSave();
  const [start, setStart] = useState(profile.planStart ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const { id: _id, email: _email, ...current } = profile;
    const planStart = start || null;
    if (await save(() => api("/me", "PUT", { ...current, planStart }))) onSaved(planStart);
  }

  return (
    <Paper component="form" className="flex flex-col gap-2 px-3.5 py-3 desk:max-w-md" onSubmit={submit}>
      <div className="flex items-end gap-2">
        <TextInput
          className="flex-1"
          label="Semana 1 começa em"
          type="date"
          min="2020-01-01"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
        <Button type="submit" className="flex-none" disabled={busy || start === (profile.planStart ?? "")}>
          Salvar
        </Button>
      </div>
      <Text size="12px" c="dimmed">
        {profile.planStart ? "As semanas trocam na segunda-feira." : "Sem data, a semana segue o dia do mês."}
      </Text>
      <ErrorNote message={error} />
    </Paper>
  );
}
