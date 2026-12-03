import { ActionIcon, Button, NativeSelect, Paper, Text, TextInput, Title, UnstyledButton } from "@mantine/core";
import { ACTIVITIES, addDays, AVATARS, toDateKey, type Activity, type DayTotal, type Profile, type Weight } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Avatar } from "../components/Avatar.tsx";
import { Choices, Content, ErrorNote, Header, Icon, Rows } from "../components/ui.tsx";
import type { Theme } from "../theme.ts";

const ACTIVITY_LABELS: Record<Activity, string> = { sedentario: "Sedentário", leve: "Leve (caminhada)", moderado: "Moderado (caminhada e natação)" };
const THEMES: [Theme, string][] = [["auto", "Automático"], ["claro", "Claro"], ["escuro", "Escuro"]];
const VIEWS = ["Informações pessoais", "Metas", "Peso e progresso", "Aparência"] as const;
type View = (typeof VIEWS)[number];

const br = (key: string) => key.split("-").reverse().join("/");
const num = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : null);
const show = (v: number | null | undefined, unit: string) => (v == null ? "—" : `${v.toLocaleString("pt-BR")} ${unit}`);

type Props = { profile: Profile; onSaved: () => void; theme: Theme; onTheme: (t: Theme) => void; onLogout: () => Promise<void> };

export function ProfilePage({ profile, onSaved, theme, onTheme, onLogout }: Props) {
  const [view, setView] = useState<View>();
  const weights = useApi<Weight[]>("/weights");
  const { save, error } = useSave();

  if (view) {
    return (
      <>
        <Header title={view}>
          <ActionIcon variant="transparent" c="white" aria-label="Voltar ao perfil" onClick={() => setView(undefined)}><Icon name="back" /></ActionIcon>
        </Header>
        <Content narrow>
          {view === "Informações pessoais" && <Details profile={profile} onSaved={onSaved} />}
          {view === "Metas" && <Goals profile={profile} onSaved={onSaved} />}
          {view === "Peso e progresso" && <Progress weights={weights} />}
          {view === "Aparência" && <Choices cols={3} value={theme} onChange={onTheme} options={THEMES} />}
        </Content>
      </>
    );
  }

  const stats = [["Peso", show(weights.data?.[0]?.kg, "kg")], ["Altura", show(profile.heightCm, "cm")], ["Por dia", show(profile.dailyGoal, "kcal")]];

  return (
    <>
      <header className="mx-auto flex w-full flex-col items-center gap-1.5 rounded-b-[28px] bg-header px-4 pt-[calc(18px+env(safe-area-inset-top))] pb-[18px] text-white desk:mt-6 desk:max-w-[960px] desk:rounded-3xl">
        <Avatar id={profile.avatar} size={96} />
        <Title order={1} fz={22}>{profile.name}</Title>
        <span className="text-[13px]">{profile.email}</span>
      </header>
      <Content narrow>
        <ErrorNote message={weights.error} onRetry={weights.reload} />
        <dl className="grid grid-cols-3 gap-2">
          {stats.map(([label, value]) => (
            <Paper key={label} className="flex flex-col gap-0.5 px-1.5 py-2.5 text-center">
              <Text component="dt" size="xs" c="dimmed">{label}</Text>
              <Text component="dd" size="15px" fw={700}>{value}</Text>
            </Paper>
          ))}
        </dl>
        <Paper className="flex flex-col px-3.5 py-1">
          {VIEWS.map((v) => (
            <UnstyledButton key={v} className="flex min-h-[50px] items-center justify-between font-semibold not-first:border-t not-first:border-line" onClick={() => setView(v)}>
              {v}<Icon name="next" size={18} />
            </UnstyledButton>
          ))}
        </Paper>
        <ErrorNote message={error} />
        <Button variant="transparent" c="var(--accent)" td="underline" onClick={() => save(onLogout)}>Sair da conta</Button>
      </Content>
    </>
  );
}

function useProfileForm(profile: Profile, onSaved: () => void) {
  const { save, error, busy } = useSave();
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent, changes: Partial<Profile>) {
    event.preventDefault();
    setSaved(false);
    const { id: _id, email: _email, ...current } = profile;
    if (await save(() => api("/me", "PUT", { ...current, ...changes }))) {
      setSaved(true);
      onSaved();
    }
  }
  const footer = (
    <>
      <ErrorNote message={error} />
      <Button type="submit" className="flex-none" disabled={busy}>Salvar</Button>
      <Text role="status" size="13px" c="var(--accent)" ta="center">{saved && "Salvo."}</Text>
    </>
  );
  return { submit, footer };
}

function Details({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const form = useProfileForm(profile, onSaved);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age ?? ""));
  const [height, setHeight] = useState(String(profile.heightCm ?? ""));
  const [activity, setActivity] = useState(profile.activity ?? "");
  const [avatar, setAvatar] = useState(profile.avatar);

  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => form.submit(e, { name, age: num(age), heightCm: num(height), activity: (activity || null) as Activity | null, avatar })}>
      <div className="flex justify-center gap-4.5">
        {AVATARS.map((a, i) => (
          <UnstyledButton key={a} className={`rounded-full border-[3px] p-1 ${a === avatar ? "border-prim" : "border-transparent"}`} aria-pressed={a === avatar} aria-label={`Avatar ${i + 1}`} onClick={() => setAvatar(a)}>
            <Avatar id={a} size={76} />
          </UnstyledButton>
        ))}
      </div>
      <TextInput label="Nome" value={name} onChange={(e) => setName(e.target.value)} required withAsterisk={false} maxLength={120} />
      <TextInput label="E-mail" value={profile.email} readOnly />
      <TextInput label="Idade" type="number" inputMode="numeric" min="14" max="110" value={age} onChange={(e) => setAge(e.target.value)} />
      <TextInput label="Altura (cm)" type="number" inputMode="numeric" min="100" max="250" value={height} onChange={(e) => setHeight(e.target.value)} />
      <NativeSelect label="Nível de atividade" value={activity} onChange={(e) => setActivity(e.target.value as Activity | "")}
        data={[{ value: "", label: "Não informado" }, ...ACTIVITIES.map((a) => ({ value: a, label: ACTIVITY_LABELS[a] }))]} />
      {form.footer}
    </form>
  );
}

function Goals({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const form = useProfileForm(profile, onSaved);
  const [goal, setGoal] = useState(String(profile.dailyGoal));
  const [target, setTarget] = useState(String(profile.targetKg ?? ""));

  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => form.submit(e, { dailyGoal: Number(goal), targetKg: num(target) })}>
      <TextInput label="Meta diária (kcal)" type="number" inputMode="numeric" min="1200" max="6000" value={goal} onChange={(e) => setGoal(e.target.value)} required withAsterisk={false} />
      <TextInput label="Peso desejado (kg)" type="number" inputMode="decimal" min="30" max="400" step="0.1" value={target} onChange={(e) => setTarget(e.target.value)} />
      {form.footer}
    </form>
  );
}

function Progress({ weights }: { weights: ReturnType<typeof useApi<Weight[]>> }) {
  const today = toDateKey(new Date());
  const history = useApi<DayTotal[]>(`/history?from=${addDays(today, -6)}&to=${today}`);
  const { save, error, busy } = useSave();
  const [kg, setKg] = useState("");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api("/weights", "POST", { date: today, kg: Number(kg) }))) {
      setKg("");
      weights.reload();
    }
  }

  return (
    <>
      <Paper component="form" className="flex flex-col gap-2.5 px-3.5 py-3" onSubmit={add}>
        <TextInput label="Peso de hoje (kg)" type="number" inputMode="decimal" step="0.1" min="30" max="400" value={kg} onChange={(e) => setKg(e.target.value)} required withAsterisk={false} />
        <ErrorNote message={error || weights.error} />
        <Button type="submit" className="flex-none" disabled={busy}>Registrar peso</Button>
        {weights.data && weights.data.length > 0 && <Rows rows={weights.data.map((w) => [br(w.date), show(w.kg, "kg")])} />}
      </Paper>
      <Paper component="section" className="flex flex-col gap-2.5 px-3.5 py-3">
        <Title order={2} fz={16}>Últimos 7 dias</Title>
        <ErrorNote message={history.error} onRetry={history.reload} />
        {history.data?.length === 0 && <Text size="13px" c="dimmed">Nenhum lançamento ainda.</Text>}
        {history.data && history.data.length > 0 && <Rows rows={history.data.map((d) => [br(d.date), show(d.kcal, "kcal")])} />}
      </Paper>
    </>
  );
}
