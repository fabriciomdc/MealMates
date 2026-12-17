import { Paper, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { MEAL_LABELS, type Meal } from "@mealmates/shared";
import type { ReactNode } from "react";
import { RecipeArt } from "./recipe-art.tsx";
import { Icon } from "./ui.tsx";

export function MealRow({
  meal,
  name,
  kcal,
  done,
  onOpen,
  photo,
  children,
}: {
  meal: Meal;
  name: string;
  kcal: number;
  done?: boolean;
  onOpen: () => void;
  photo?: string;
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
      <RecipeArt name={name} size={44} photo={photo} />
      <UnstyledButton className="flex min-h-11 min-w-0 flex-1 flex-col gap-0.5" aria-haspopup="dialog" onClick={onOpen}>
        <Text size="13px" c="dimmed">
          {MEAL_LABELS[meal]}
        </Text>
        <Text size="sm" fw={700}>
          {name}
        </Text>
      </UnstyledButton>
      <Text size="13px" fw={700} c="var(--accent)" className="whitespace-nowrap">
        {kcal} kcal
      </Text>
      {children}
    </Paper>
  );
}
