import { ActionIcon, Button, NativeSelect, Paper, Text, TextInput, Title, UnstyledButton } from "@mantine/core";
import {
  ACTIVITIES,
  type Activity,
  AVATARS,
  addDays,
  type DayTotal,
  type Profile,
  SEXES,
  type Sex,
  toDateKey,
  type Weight,
} from "@mealmates/shared";
import { type FormEvent, type ReactNode, useState } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Appearance } from "../components/appearance.tsx";
import { Avatar } from "../components/avatar.tsx";
import { BodyEstimates, GoalEstimate } from "../components/estimates.tsx";
import { Content, ErrorNote, FormActions, FormModal, Header, Icon, Rows } from "../components/ui.tsx";
import type { Theme } from "../theme.ts";
import { useDesktop } from "../use-desktop.ts";

const ACTIVITY_LABELS: Record<Activity, string> = {
  sedentario: "Sedentário",
  leve: "Leve (caminhada)",
  moderado: "Moderado (caminhada e natação)",
};
const SEX_LABELS: Record<Sex, string> = { feminino: "Feminino", masculino: "Masculino" };
const VIEWS = ["Informações pessoais", "Metas", "Peso e progresso", "Aparência"] as const;
type View = (typeof VIEWS)[number];

const br = (key: string) => key.split("-").reverse().join("/");
const weekday = (key: string) => {
  const text = new Date(`${key}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const num = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : null);
const show = (v: number | null | undefined, unit: string) => (v == null ? "—" : `${v.toLocaleString("pt-BR")} ${unit}`);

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

function useProfileForm(profile: Profile, onSaved: () => void, onClose?: () => void) {
  const { save, error, busy } = useSave();
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent, changes: Partial<Profile>) {
    event.preventDefault();
    setSaved(false);
    const { id: _id, email: _email, ...current } = profile;
    if (await save(() => api("/me", "PUT", { ...current, ...changes }))) {
      setSaved(true);
      onSaved();
      onClose?.();
    }
  }
  const footer = (
    <>
      <ErrorNote message={error} />
      <FormActions label="Salvar" busy={busy} onCancel={onClose} />
      <Text role="status" size="13px" c="var(--accent)" ta="center">
        {saved && "Salvo."}
      </Text>
    </>
  );
  return { submit, footer };
}

function Details({ profile, onSaved, onClose }: { profile: Profile; onSaved: () => void; onClose?: () => void }) {
  const form = useProfileForm(profile, onSaved, onClose);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age ?? ""));
  const [height, setHeight] = useState(String(profile.heightCm ?? ""));
  const [activity, setActivity] = useState(profile.activity ?? "");
  const [sex, setSex] = useState(profile.sex ?? "");
  const [avatar, setAvatar] = useState(profile.avatar);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) =>
        form.submit(e, {
          name,
          age: num(age),
          heightCm: num(height),
          activity: (activity || null) as Activity | null,
          sex: (sex || null) as Sex | null,
          avatar,
        })
      }
    >
      <div className="flex justify-center gap-4.5">
        {AVATARS.map((a, i) => (
          <UnstyledButton
            key={a}
            className={`rounded-full border-[3px] p-1 ${a === avatar ? "border-prim" : "border-transparent"}`}
            aria-pressed={a === avatar}
            aria-label={`Avatar ${i + 1}`}
            onClick={() => setAvatar(a)}
          >
            <Avatar id={a} size={76} />
          </UnstyledButton>
        ))}
      </div>
      <div className="flex flex-col gap-3 desk:grid desk:grid-cols-2">
        <TextInput
          label="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          withAsterisk={false}
          maxLength={120}
        />
        <TextInput label="E-mail" value={profile.email} readOnly />
        <TextInput
          label="Idade"
          type="number"
          inputMode="numeric"
          min="14"
          max="110"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />
        <TextInput
          label="Altura (cm)"
          type="number"
          inputMode="numeric"
          min="100"
          max="250"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
        />
        <NativeSelect
          label="Sexo (usado no cálculo do basal)"
          value={sex}
          onChange={(e) => setSex(e.target.value as Sex | "")}
          data={[{ value: "", label: "Não informado" }, ...SEXES.map((s) => ({ value: s, label: SEX_LABELS[s] }))]}
        />
        <NativeSelect
          label="Nível de atividade"
          value={activity}
          onChange={(e) => setActivity(e.target.value as Activity | "")}
          data={[
            { value: "", label: "Não informado" },
            ...ACTIVITIES.map((a) => ({ value: a, label: ACTIVITY_LABELS[a] })),
          ]}
        />
      </div>
      {form.footer}
    </form>
  );
}

function Goals({ profile, onSaved, onClose }: { profile: Profile; onSaved: () => void; onClose?: () => void }) {
  const form = useProfileForm(profile, onSaved, onClose);
  const [goal, setGoal] = useState(String(profile.dailyGoal));
  const [target, setTarget] = useState(String(profile.targetKg ?? ""));

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => form.submit(e, { dailyGoal: Number(goal), targetKg: num(target) })}
    >
      <TextInput
        label="Meta diária (kcal)"
        type="number"
        inputMode="numeric"
        min="1200"
        max="6000"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        required
        withAsterisk={false}
      />
      <TextInput
        label="Peso desejado (kg)"
        type="number"
        inputMode="decimal"
        min="30"
        max="400"
        step="0.1"
        value={target}
        onChange={(e) => setTarget(e.target.value)}
      />
      {form.footer}
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <Paper component="section" className="flex flex-col gap-3.5 p-5">
      <div>
        <Title order={2} fz={18}>
          {title}
        </Title>
        <Text size="13px" c="dimmed">
          {hint}
        </Text>
      </div>
      {children}
    </Paper>
  );
}

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-0.5">
          <Text component="dt" size="13px" c="dimmed">
            {label}
          </Text>
          <Text component="dd" fw={700}>
            {value}
          </Text>
        </div>
      ))}
    </dl>
  );
}

type WeightFormProps = { weights: ReturnType<typeof useApi<Weight[]>>; onClose?: () => void; onSaved?: () => void };

function WeightForm({ weights, onClose, onSaved }: WeightFormProps) {
  const today = toDateKey(new Date());
  const { save, error, busy } = useSave();
  const [kg, setKg] = useState("");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api("/weights", "POST", { date: today, kg: Number(kg) }))) {
      setKg("");
      weights.reload();
      onSaved?.();
      onClose?.();
    }
  }

  return (
    <form className="flex flex-col gap-2.5" onSubmit={add}>
      <TextInput
        label="Peso de hoje (kg)"
        type="number"
        inputMode="decimal"
        step="0.1"
        min="30"
        max="400"
        value={kg}
        onChange={(e) => setKg(e.target.value)}
        required
        withAsterisk={false}
      />
      <ErrorNote message={error || weights.error} />
      <FormActions label={onClose ? "Registrar" : "Registrar peso"} busy={busy} onCancel={onClose} />
      {!onClose && weights.data && weights.data.length > 0 && (
        <div className="max-h-52 overflow-y-auto">
          <Rows rows={weights.data.map((w) => [br(w.date), show(w.kg, "kg")])} />
        </div>
      )}
    </form>
  );
}

function History({ chart }: { chart?: boolean }) {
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
