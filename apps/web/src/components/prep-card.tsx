import { Button, Checkbox, Paper, Progress, Text } from "@mantine/core";
import { PREP_GUIDE, type PrepStep, STORAGE_LABELS } from "@mealmates/shared";
import { useState } from "react";
import { PrepSheetBlocks } from "./prep-sheet.tsx";

const storageKey = (week: number) => `mealmates-prep-${week}`;

const readDone = (week: number): string[] => JSON.parse(localStorage.getItem(storageKey(week)) ?? "[]");

const duration = (steps: PrepStep[]) => {
  const total = steps.reduce((sum, step) => sum + step.minutes, 0);
  return `${Math.floor(total / 60)}h${String(total % 60).padStart(2, "0")}`;
};

export function PrepCard({ week }: { week: number }) {
  const { saturday, sunday } = PREP_GUIDE[week]!;
  const [done, setDone] = useState(() => readDone(week));
  const count = saturday.length + sunday.length;

  const save = (next: string[]) => {
    localStorage.setItem(storageKey(week), JSON.stringify(next));
    setDone(next);
  };
  const toggle = (title: string) =>
    save(done.includes(title) ? done.filter((item) => item !== title) : [...done, title]);

  return (
    <Paper component="details" className="flex-none px-3.5 py-3">
      <summary className="min-h-6 cursor-pointer text-sm font-bold">
        Preparo para a semana {week + 1} · {done.length} de {count}
      </summary>
      <Progress value={(done.length / count) * 100} mt="sm" aria-label="Preparo concluído" />
      <PrepSheetBlocks week={week} />
      <div className="mt-3 grid gap-4 desk:grid-cols-2">
        {[
          { day: "Sábado", steps: saturday },
          { day: "Domingo", steps: sunday },
        ].map(({ day, steps }) => (
          <section key={day} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <Text fw={700} c="var(--accent)">
                {day}
              </Text>
              <Text size="12px" c="dimmed">
                cerca de {duration(steps)} somando tudo
              </Text>
            </div>
            {steps.map((step) => (
              <label key={step.title} className="flex cursor-pointer gap-3 rounded-2xl border border-line p-3">
                <Checkbox
                  className="flex-none"
                  checked={done.includes(step.title)}
                  onChange={() => toggle(step.title)}
                />
                <span className={`flex min-w-0 flex-col gap-1 ${done.includes(step.title) ? "opacity-55" : ""}`}>
                  <span className="text-sm font-bold">{step.title}</span>
                  <span className="text-[13px]">{step.how}</span>
                  <span className="text-xs text-muted">Vai em: {step.usedIn}</span>
                  <span className="text-xs font-semibold text-accent">
                    {step.minutes} min · {STORAGE_LABELS[step.keep]}
                  </span>
                </span>
              </label>
            ))}
          </section>
        ))}
      </div>
      {done.length > 0 && (
        <Button variant="transparent" c="var(--accent)" mt="sm" onClick={() => save([])}>
          Desmarcar tudo
        </Button>
      )}
    </Paper>
  );
}
