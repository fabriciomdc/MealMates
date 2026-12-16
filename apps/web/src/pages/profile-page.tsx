import { ActionIcon, Button, Paper, Text, Title, UnstyledButton } from "@mantine/core";
import type { Profile, Weight } from "@mealmates/shared";
import { useState } from "react";
import { useApi, useSave } from "../api.ts";
import { Appearance } from "../components/appearance.tsx";
import { Avatar } from "../components/avatar.tsx";
import { BodyEstimates, GoalEstimate } from "../components/estimates.tsx";
import { br, show } from "../components/profile/format.ts";
import { History } from "../components/profile/history.tsx";
import { ACTIVITY_LABELS, Details, Goals, SEX_LABELS } from "../components/profile/profile-forms.tsx";
import { Facts, Section } from "../components/profile/section.tsx";
import { WeightForm } from "../components/profile/weight-form.tsx";
import { Content, ErrorNote, FormModal, Header, Icon, Rows } from "../components/ui.tsx";
import type { Theme } from "../theme.ts";
import { useDesktop } from "../use-desktop.ts";

const VIEWS = ["Informações pessoais", "Metas", "Peso e progresso", "Aparência"] as const;
type View = (typeof VIEWS)[number];

type Props = {
  profile: Profile;
  onSaved: () => void;
  theme: Theme;
  onTheme: (t: Theme) => void;
  onLogout: () => Promise<void>;
};

export function ProfilePage({ profile, onSaved, theme, onTheme, onLogout }: Props) {
  const desktop = useDesktop();
  const [view, setView] = useState<View>();
  const [section, setSection] = useState<View>(VIEWS[0]);
  const [editing, setEditing] = useState<"info" | "goals" | "weight">();
  const [records, setRecords] = useState(0);
  const weights = useApi<Weight[]>("/weights");
  const { save, error } = useSave();

  if (view && !desktop) {
    return (
      <>
        <Header title={view}>
          <ActionIcon variant="transparent" c="white" aria-label="Voltar ao perfil" onClick={() => setView(undefined)}>
            <Icon name="back" />
          </ActionIcon>
        </Header>
        <Content>
          {view === "Informações pessoais" && (
            <>
              <Details profile={profile} onSaved={onSaved} />
              <BodyEstimates profile={profile} weightKg={weights.data?.[0]?.kg ?? null} />
            </>
          )}
          {view === "Metas" && (
            <>
              <Goals key={profile.dailyGoal} profile={profile} onSaved={onSaved} />
              <GoalEstimate profile={profile} weightKg={weights.data?.[0]?.kg ?? null} onSaved={onSaved} />
            </>
          )}
          {view === "Peso e progresso" && (
            <>
              <Paper className="px-3.5 py-3">
                <WeightForm weights={weights} />
              </Paper>
              <History />
            </>
          )}
          {view === "Aparência" && (
            <Paper className="px-3.5 py-3">
              <Appearance theme={theme} onTheme={onTheme} />
            </Paper>
          )}
        </Content>
      </>
    );
  }

  const stats = [
    ["Peso", show(weights.data?.[0]?.kg, "kg")],
    ["Altura", show(profile.heightCm, "cm")],
    ["Por dia", show(profile.dailyGoal, "kcal")],
  ];

  if (desktop) {
    const close = () => setEditing(undefined);
    const lastWeight = weights.data?.[0]?.kg;

    return (
      <>
        <Header title="Perfil" subtitle="Seus dados ficam visíveis só para você" />
        <Content>
          <ErrorNote message={weights.error} onRetry={weights.reload} />
          <ErrorNote message={error} />
          <div className="grid grid-cols-[minmax(260px,300px)_minmax(0,1fr)] items-start gap-4">
            <div className="flex flex-col gap-3.5">
              <Paper className="flex flex-col items-center gap-2 p-5">
                <Avatar id={profile.avatar} size={104} />
                <strong className="text-lg">{profile.name}</strong>
                <Text size="13px" c="dimmed">
                  {profile.email}
                </Text>
                <div className="w-full">
                  <Rows
                    rows={[
                      ["Peso", show(lastWeight, "kg")],
                      ["Altura", show(profile.heightCm, "cm")],
                      ["Meta diária", show(profile.dailyGoal, "kcal")],
                    ]}
                  />
                </div>
              </Paper>
              <Paper className="flex flex-col gap-1 p-2" role="group" aria-label="Seções do perfil">
                {VIEWS.map((v) => (
                  <UnstyledButton
                    key={v}
                    aria-pressed={v === section}
                    onClick={() => setSection(v)}
                    className="flex h-12 items-center justify-between rounded-[14px] px-3.5 font-semibold text-muted aria-pressed:bg-soft aria-pressed:text-accent"
                  >
                    {v}
                    <Icon name="next" size={18} />
                  </UnstyledButton>
                ))}
              </Paper>
              <Button variant="transparent" c="var(--accent)" onClick={() => save(onLogout)}>
                Sair da conta
              </Button>
            </div>

            {section === "Informações pessoais" && (
              <Section title={section} hint="Dados usados no seu perfil">
                <Facts
                  items={[
                    ["Nome", profile.name],
                    ["E-mail", profile.email],
                    ["Idade", show(profile.age, "anos")],
                    ["Altura", show(profile.heightCm, "cm")],
                    ["Sexo", profile.sex ? SEX_LABELS[profile.sex] : "Não informado"],
                    ["Nível de atividade", profile.activity ? ACTIVITY_LABELS[profile.activity] : "Não informado"],
                  ]}
                />
                <Button className="flex-none self-start" onClick={() => setEditing("info")}>
                  Editar informações
                </Button>
                <BodyEstimates profile={profile} weightKg={lastWeight ?? null} />
              </Section>
            )}
            {section === "Metas" && (
              <Section title={section} hint="Quanto comer por dia e onde você quer chegar">
                <Facts
                  items={[
                    ["Meta diária", show(profile.dailyGoal, "kcal")],
                    ["Peso desejado", profile.targetKg == null ? "Não informado" : show(profile.targetKg, "kg")],
                  ]}
                />
                <Button className="flex-none self-start" onClick={() => setEditing("goals")}>
                  Editar metas
                </Button>
                <GoalEstimate profile={profile} weightKg={lastWeight ?? null} onSaved={onSaved} />
              </Section>
            )}
            {section === "Peso e progresso" && (
              <Section title={section} hint="Acompanhe o peso e a semana">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Facts items={[["Último peso", show(lastWeight, "kg")]]} />
                  <Button className="flex-none" onClick={() => setEditing("weight")}>
                    + Registrar peso
                  </Button>
                </div>
                <History key={records} chart />
                {weights.data && weights.data.length > 0 && (
                  <div className="max-h-52 overflow-y-auto">
                    <Rows rows={weights.data.map((w) => [br(w.date), show(w.kg, "kg")])} />
                  </div>
                )}
              </Section>
            )}
            {section === "Aparência" && (
              <Section title={section} hint="Escolha o tema do aplicativo">
                <div className="max-w-80">
                  <Appearance theme={theme} onTheme={onTheme} />
                </div>
              </Section>
            )}
          </div>

          {editing === "info" && (
            <FormModal title="Editar informações" onClose={close}>
              <Details profile={profile} onSaved={onSaved} onClose={close} />
            </FormModal>
          )}
          {editing === "goals" && (
            <FormModal title="Editar metas" onClose={close}>
              <Goals profile={profile} onSaved={onSaved} onClose={close} />
            </FormModal>
          )}
          {editing === "weight" && (
            <FormModal title="Registrar peso" onClose={close}>
              <WeightForm weights={weights} onClose={close} onSaved={() => setRecords(records + 1)} />
            </FormModal>
          )}
        </Content>
      </>
    );
  }

  return (
    <>
      <header className="mx-auto flex w-full flex-col items-center gap-1.5 rounded-b-[28px] bg-header px-4 pt-[calc(18px+env(safe-area-inset-top))] pb-[18px] text-white">
        <Avatar id={profile.avatar} size={96} />
        <Title order={1} fz={22}>
          {profile.name}
        </Title>
        <span className="text-[13px]">{profile.email}</span>
      </header>
      <Content>
        <ErrorNote message={weights.error} onRetry={weights.reload} />
        <dl className="grid grid-cols-3 gap-2">
          {stats.map(([label, value]) => (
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
        <Paper className="flex flex-col px-3.5 py-1">
          {VIEWS.map((v) => (
            <UnstyledButton
              key={v}
              className="flex min-h-[50px] items-center justify-between font-semibold not-first:border-t not-first:border-line"
              onClick={() => setView(v)}
            >
              {v}
              <Icon name="next" size={18} />
            </UnstyledButton>
          ))}
        </Paper>
        <ErrorNote message={error} />
        <Button variant="transparent" c="var(--accent)" td="underline" onClick={() => save(onLogout)}>
          Sair da conta
        </Button>
      </Content>
    </>
  );
}
