import { ACTIVITIES, addDays, AVATARS, toDateKey, type Activity, type DayTotal, type Profile, type Weight } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Avatar } from "../components/Avatar.tsx";
import { ErrorNote, Header, Icon } from "../components/ui.tsx";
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
          <button className="back" aria-label="Voltar ao perfil" onClick={() => setView(undefined)}><Icon name="back" /></button>
        </Header>
        <div className="content narrow">
          {view === "Informações pessoais" && <Details profile={profile} onSaved={onSaved} />}
          {view === "Metas" && <Goals profile={profile} onSaved={onSaved} />}
          {view === "Peso e progresso" && <Progress weights={weights} />}
          {view === "Aparência" && (
            <div className="grid categories">
              {THEMES.map(([id, label]) => <button key={id} className="chip" aria-pressed={theme === id} onClick={() => onTheme(id)}>{label}</button>)}
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <header className="top profile">
        <Avatar id={profile.avatar} size={96} />
        <h1>{profile.name}</h1>
        <span>{profile.email}</span>
      </header>
      <div className="content narrow">
        <ErrorNote message={weights.error} onRetry={weights.reload} />
        <dl className="stats">
          <div className="card"><dt>Peso</dt><dd>{show(weights.data?.[0]?.kg, "kg")}</dd></div>
          <div className="card"><dt>Altura</dt><dd>{show(profile.heightCm, "cm")}</dd></div>
          <div className="card"><dt>Por dia</dt><dd>{show(profile.dailyGoal, "kcal")}</dd></div>
        </dl>
        <div className="card menu">
          {VIEWS.map((v) => <button key={v} onClick={() => setView(v)}>{v}<Icon name="next" size={18} /></button>)}
        </div>
        <ErrorNote message={error} />
        <button className="link" onClick={() => save(onLogout)}>Sair da conta</button>
      </div>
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
      <button className="primary" disabled={busy}>Salvar</button>
      <p className="notice" role="status">{saved && "Salvo."}</p>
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
    <form className="stack" onSubmit={(e) => form.submit(e, { name, age: num(age), heightCm: num(height), activity: (activity || null) as Activity | null, avatar })}>
      <div className="avatars">
        {AVATARS.map((a, i) => (
          <button key={a} type="button" aria-pressed={a === avatar} aria-label={`Avatar ${i + 1}`} onClick={() => setAvatar(a)}><Avatar id={a} size={76} /></button>
        ))}
      </div>
      <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></label>
      <label>E-mail<input value={profile.email} readOnly /></label>
      <label>Idade<input type="number" inputMode="numeric" min="14" max="110" value={age} onChange={(e) => setAge(e.target.value)} /></label>
      <label>Altura (cm)<input type="number" inputMode="numeric" min="100" max="250" value={height} onChange={(e) => setHeight(e.target.value)} /></label>
      <label>Nível de atividade
        <select value={activity} onChange={(e) => setActivity(e.target.value)}>
          <option value="">Não informado</option>
          {ACTIVITIES.map((a) => <option key={a} value={a}>{ACTIVITY_LABELS[a]}</option>)}
        </select>
      </label>
      {form.footer}
    </form>
  );
}

function Goals({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const form = useProfileForm(profile, onSaved);
  const [goal, setGoal] = useState(String(profile.dailyGoal));
  const [target, setTarget] = useState(String(profile.targetKg ?? ""));

  return (
    <form className="stack" onSubmit={(e) => form.submit(e, { dailyGoal: Number(goal), targetKg: num(target) })}>
      <label>Meta diária (kcal)<input type="number" inputMode="numeric" min="1200" max="6000" value={goal} onChange={(e) => setGoal(e.target.value)} required /></label>
      <label>Peso desejado (kg)<input type="number" inputMode="decimal" min="30" max="400" step="0.1" value={target} onChange={(e) => setTarget(e.target.value)} /></label>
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
      <form className="card" onSubmit={add}>
        <label>Peso de hoje (kg)<input type="number" inputMode="decimal" step="0.1" min="30" max="400" value={kg} onChange={(e) => setKg(e.target.value)} required /></label>
        <ErrorNote message={error || weights.error} />
        <button className="primary" disabled={busy}>Registrar peso</button>
        {weights.data && weights.data.length > 0 && <ul>{weights.data.map((w) => <li key={w.id}><span>{br(w.date)}</span><span>{show(w.kg, "kg")}</span></li>)}</ul>}
      </form>
      <section className="card">
        <h2>Últimos 7 dias</h2>
        <ErrorNote message={history.error} onRetry={history.reload} />
        {history.data?.length === 0 && <small>Nenhum lançamento ainda.</small>}
        {history.data && history.data.length > 0 && <ul>{history.data.map((d) => <li key={d.date}><span>{br(d.date)}</span><span>{show(d.kcal, "kcal")}</span></li>)}</ul>}
      </section>
    </>
  );
}
