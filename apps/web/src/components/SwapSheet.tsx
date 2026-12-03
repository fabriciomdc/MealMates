import { Modal, Paper, Text, TextInput, Title, UnstyledButton } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { MEAL_LABELS, planOptions, type Meal, type PlanItem, type Recipe } from "@mealmates/shared";
import { useState } from "react";
import { useApi } from "../api.ts";
import { ErrorNote, Loading, RoundButton } from "./ui.tsx";

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

type Props = { meal: Meal; current: string; onPick: (item: PlanItem) => void; onClose: () => void };

export function SwapSheet({ meal, current, onPick, onClose }: Props) {
  const desktop = useMediaQuery("(min-width: 56.25em)");
  const recipes = useApi<Recipe[]>("/recipes");
  const [query, setQuery] = useState("");
  const [portions, setPortions] = useState(1);

  const matches = (name: string) => plain(name).includes(plain(query));
  const saved = recipes.data
    ?.filter((r) => matches(r.name))
    .map((r) => ({ meal, name: portions === 1 ? r.name : `${portions}x ${r.name}`, label: r.name, kcal: r.kcalPerServing * portions }));
  const fromPlan = planOptions(meal).filter((i) => matches(i.name));

  const option = (item: PlanItem, label: string) => (
    <UnstyledButton key={label} className="flex-none" aria-current={item.name === current || undefined} onClick={() => onPick(item)}>
      <Paper className={`flex min-h-14 items-center gap-2.5 px-3.5 py-3 ${item.name === current ? "!border-2 !border-prim !bg-soft" : ""}`}>
        <Text size="sm" fw={700} className="min-w-0 flex-1">{label}</Text>
        <Text size="13px" fw={700} c="var(--accent)">{item.kcal} kcal</Text>
      </Paper>
    </UnstyledButton>
  );

  return (
    <Modal opened onClose={onClose} title={`Trocar ${MEAL_LABELS[meal].toLowerCase()}`} closeButtonProps={{ "aria-label": "Fechar", size: 44, radius: "xl" }}
      size={560} radius={24} centered={desktop} yOffset={desktop ? undefined : 0}
      styles={{ inner: desktop ? {} : { alignItems: "flex-end", padding: 0 }, content: { background: "var(--bg)" }, header: { background: "var(--bg)" }, title: { fontWeight: 700 }, body: { paddingTop: 4 } }}>
      <div className="flex flex-col gap-2">
        <TextInput data-autofocus aria-label="Buscar" type="search" placeholder="Buscar" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="flex items-center gap-2.5">
          <Title order={3} fz={13} c="dimmed" className="flex-1">Minhas receitas</Title>
          <RoundButton label="Menos uma porção" icon="minus" disabled={portions <= 1} onClick={() => setPortions(portions - 1)} />
          <span aria-live="polite">{portions} {portions === 1 ? "porção" : "porções"}</span>
          <RoundButton label="Mais uma porção" icon="plus" disabled={portions >= 10} onClick={() => setPortions(portions + 1)} />
        </div>
        <ErrorNote message={recipes.error} onRetry={recipes.reload} />
        {!saved ? !recipes.error && <Loading /> : saved.map(({ label, ...item }) => option(item, label))}
        {saved?.length === 0 && <Text size="13px" c="dimmed">{query ? "Nenhuma receita com esse nome." : "Você ainda não salvou receitas."}</Text>}
        {fromPlan.length > 0 && <Title order={3} fz={13} c="dimmed">Sugestões do plano</Title>}
        {fromPlan.map((item) => option(item, item.name))}
      </div>
    </Modal>
  );
}
