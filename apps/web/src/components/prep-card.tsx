import { List, Paper, Text } from "@mantine/core";
import { PREP_GUIDE } from "@mealmates/shared";

export function PrepCard({ week }: { week: number }) {
  const { saturday, sunday } = PREP_GUIDE[week]!;
  return (
    <Paper component="details" className="flex-none px-3.5 py-3">
      <summary className="min-h-6 cursor-pointer text-sm font-bold">Preparo do fim de semana · semana {week + 1}</summary>
      <div className="mt-2 grid gap-3 desk:grid-cols-2">
        {[
          ["Sábado", saturday],
          ["Domingo", sunday],
        ].map(([day, steps]) => (
          <div key={day as string}>
            <Text size="13px" fw={700} c="var(--accent)" mb={4}>
              {day}
            </Text>
            <List size="sm" spacing={4}>
              {(steps as string[]).map((step) => (
                <List.Item key={step}>{step}</List.Item>
              ))}
            </List>
          </div>
        ))}
      </div>
    </Paper>
  );
}
