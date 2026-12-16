import { Button, Paper, Text, Title } from "@mantine/core";
import {
  type BodyData,
  basalRate,
  bodyMassIndex,
  bodyMassLabel,
  dailyExpenditure,
  type Profile,
  suggestGoal,
} from "@mealmates/shared";
import { api, useSave } from "../api.ts";
import { ErrorNote } from "./ui.tsx";

const kcal = (value: number | null) => (value == null ? "—" : `${value.toLocaleString("pt-BR")} kcal`);

const toBody = (profile: Profile, weightKg: number | null): BodyData => ({
  weightKg,
  heightCm: profile.heightCm,
  age: profile.age,
  sex: profile.sex,
  activity: profile.activity,
  targetKg: profile.targetKg,
});

function missing(data: BodyData, needsTarget: boolean) {
  const fields = [
    ["peso (em Peso e progresso)", data.weightKg],
    ["altura", data.heightCm],
    ["idade", data.age],
    ["sexo", data.sex],
    ["nível de atividade", data.activity],
    ...(needsTarget ? [["peso desejado", data.targetKg] as const] : []),
  ] as const;
  return fields.filter(([, value]) => value == null).map(([label]) => label);
}

function Estimate({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[14px] bg-soft px-3.5 py-3">
      <Text size="13px" c="dimmed">
        {label}
      </Text>
      <Text fz={20} fw={700} c="var(--accent)">
        {value}
      </Text>
      <Text size="12px" c="dimmed">
        {hint}
      </Text>
    </div>
  );
}

function Frame({ title, pending, children }: { title: string; pending: string[]; children: React.ReactNode }) {
  return (
    <Paper component="section" className="flex flex-col gap-2.5 px-3.5 py-3">
      <Title order={3} fz={15}>
        {title}
      </Title>
      {children}
      {pending.length > 0 && (
        <Text size="13px" c="dimmed">
          Para completar, preencha: {pending.join(", ")}.
        </Text>
      )}
      <Text size="12px" c="dimmed">
        Valores estimados; não substituem orientação profissional.
      </Text>
    </Paper>
  );
}

export function BodyEstimates({ profile, weightKg }: { profile: Profile; weightKg: number | null }) {
  const data = toBody(profile, weightKg);
  const bmi = weightKg != null && profile.heightCm != null ? bodyMassIndex(weightKg, profile.heightCm) : null;

  return (
    <Frame title="Seus cálculos" pending={missing(data, false)}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2">
        <Estimate
          label="IMC"
          value={bmi == null ? "—" : bmi.toLocaleString("pt-BR")}
          hint={bmi == null ? "peso ÷ altura²" : bodyMassLabel(bmi)}
        />
        <Estimate label="Basal (TMB)" value={kcal(basalRate(data))} hint="gasto em repouso, por dia" />
        <Estimate label="Gasto diário" value={kcal(dailyExpenditure(data))} hint="basal com sua atividade" />
      </div>
    </Frame>
  );
}

export function GoalEstimate({
  profile,
  weightKg,
  onSaved,
}: {
  profile: Profile;
  weightKg: number | null;
  onSaved: () => void;
}) {
  const { save, error, busy } = useSave();
  const data = toBody(profile, weightKg);
  const suggestion = suggestGoal(data);

  async function apply(dailyGoal: number) {
    const { id: _id, email: _email, ...current } = profile;
    if (await save(() => api("/me", "PUT", { ...current, dailyGoal }))) onSaved();
  }

  return (
    <Frame title="Meta estimada" pending={missing(data, true)}>
      {suggestion?.status === "minor" && (
        <Text size="sm">Antes dos 18 anos, defina a meta com um profissional de saúde.</Text>
      )}
      {suggestion?.status === "underweight-target" && (
        <Text size="sm">
          O peso desejado fica abaixo da faixa saudável para a sua altura. Converse com um profissional de saúde.
        </Text>
      )}
      {suggestion?.status === "ok" && (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2">
            <Estimate label="Meta sugerida" value={kcal(suggestion.kcal)} hint="por dia" />
            <Estimate
              label="Prazo estimado"
              value={suggestion.weeks == null ? "—" : `${suggestion.weeks} semanas`}
              hint={suggestion.weeks == null ? "sem previsão" : "até o peso desejado"}
            />
          </div>
          <ErrorNote message={error} />
          <Button
            className="flex-none self-start"
            disabled={busy || suggestion.kcal === profile.dailyGoal}
            onClick={() => apply(suggestion.kcal)}
          >
            {suggestion.kcal === profile.dailyGoal ? "Meta em uso" : "Usar esta meta"}
          </Button>
        </>
      )}
    </Frame>
  );
}
