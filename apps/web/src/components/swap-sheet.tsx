import { Button, Drawer, Modal, Paper, Text, TextInput, Title, UnstyledButton } from "@mantine/core";
import { MEAL_LABELS, type Meal, type PlanItem, planOptions, type Recipe } from "@mealmates/shared";
import { type FormEvent, useState } from "react";
import { useApi } from "../api.ts";
import { useDesktop } from "../use-desktop.ts";
import { ErrorNote, Loading, RoundButton } from "./ui.tsx";

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

type Props = { meal: Meal; current: string; onPick: (item: PlanItem) => void; onClose: () => void };

export function SwapSheet({ meal, current, onPick, onClose }: Props) {
  const desktop = useDesktop();
  const recipes = useApi<Recipe[]>("/recipes");
  const [query, setQuery] = useState("");
  const [portions, setPortions] = useState(1);
  const [writing, setWriting] = useState(false);
  const [title, setTitle] = useState("");
  const [kcal, setKcal] = useState("");

  function pickWritten(event: FormEvent) {
    event.preventDefault();
    if (title.trim()) onPick({ meal, name: title.trim(), kcal: Number(kcal) });
  }

  const matches = (name: string) => plain(name).includes(plain(query));
  const saved = recipes.data
    ?.filter((r) => matches(r.name))
    .map((r) => ({
      meal,
      name: portions === 1 ? r.name : `${portions}x ${r.name}`,
      label: r.name,
      kcal: r.kcalPerServing * portions,
    }));
  const fromPlan = planOptions(meal).filter((i) => matches(i.name));

  const option = (item: PlanItem, label: string) => (
    <UnstyledButton
      key={label}
      className="flex-none"
      aria-current={item.name === current || undefined}
      onClick={() => onPick(item)}
    >
      <Paper
        className={`flex min-h-14 items-center gap-2.5 px-3.5 py-3 ${item.name === current ? "!border-2 !border-prim !bg-soft" : ""}`}
      >
        <Text size="sm" fw={700} className="min-w-0 flex-1">
          {label}
        </Text>
        <Text size="13px" fw={700} c="var(--accent)">
          {item.kcal} kcal
        </Text>
      </Paper>
    </UnstyledButton>
  );

  const content = (
    <div className="flex flex-col gap-2">
      {writing ? (
        <Paper component="form" className="flex flex-none flex-col gap-2.5 px-3.5 py-3" onSubmit={pickWritten}>
          <TextInput
            autoFocus
            label="Título"
            placeholder="Ex.: pão com ovo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            withAsterisk={false}
            maxLength={120}
          />
          <TextInput
            label="Calorias"
            type="number"
            inputMode="numeric"
            min="0"
            max="10000"
            step="1"
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            required
            withAsterisk={false}
          />
          <Button type="submit" className="flex-none">
            Usar
          </Button>
          <Button variant="default" className="flex-none" onClick={() => setWriting(false)}>
            Cancelar
          </Button>
        </Paper>
      ) : (
        <Button variant="default" className="flex-none" onClick={() => setWriting(true)}>
          + Escrever outra coisa
        </Button>
      )}
      <TextInput
        data-autofocus
        aria-label="Buscar"
        type="search"
        placeholder="Buscar"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="flex items-center gap-2.5">
        <Title order={3} fz={13} c="dimmed" className="flex-1">
          Minhas receitas
        </Title>
        <RoundButton
          label="Menos uma porção"
          icon="minus"
          disabled={portions <= 1}
          onClick={() => setPortions(portions - 1)}
        />
        <span aria-live="polite">
          {portions} {portions === 1 ? "porção" : "porções"}
        </span>
        <RoundButton
          label="Mais uma porção"
          icon="plus"
          disabled={portions >= 10}
          onClick={() => setPortions(portions + 1)}
        />
      </div>
      <ErrorNote message={recipes.error} onRetry={recipes.reload} />
      {!saved ? !recipes.error && <Loading /> : saved.map(({ label, ...item }) => option(item, label))}
      {saved?.length === 0 && (
        <Text size="13px" c="dimmed">
          {query ? "Nenhuma receita com esse nome." : "Você ainda não salvou receitas."}
        </Text>
      )}
      {fromPlan.length > 0 && (
        <Title order={3} fz={13} c="dimmed">
          Sugestões do plano
        </Title>
      )}
      {fromPlan.map((item) => option(item, item.name))}
    </div>
  );

  const shared = {
    opened: true,
    onClose,
    title: `Trocar ${MEAL_LABELS[meal].toLowerCase()}`,
    closeButtonProps: { "aria-label": "Fechar", size: 44, radius: "xl" },
  };
  const styles = {
    content: { background: "var(--bg)" },
    header: { background: "var(--bg)" },
    title: { fontWeight: 700 },
    body: { paddingTop: 4 },
  };

  return desktop ? (
    <Drawer
      {...shared}
      position="right"
      size={360}
      styles={{
        ...styles,
        content: { background: "var(--card)", borderLeft: "2px solid var(--prim)" },
        header: { background: "var(--card)" },
      }}
    >
      {content}
    </Drawer>
  ) : (
    <Modal
      {...shared}
      yOffset={0}
      radius={24}
      size={560}
      styles={{ ...styles, inner: { alignItems: "flex-end", padding: 0 } }}
    >
      {content}
    </Modal>
  );
}
