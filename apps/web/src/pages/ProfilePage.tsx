import { addDays, toDateKey, type DayTotal, type Profile, type Weight } from "@mealmates/shared";
import { useState, type FormEvent } from "react";
import { api, save, useApi } from "../api.ts";

const NO_DAYS: DayTotal[] = [];
const NO_WEIGHTS: Weight[] = [];
const br = (key: string) => key.split("-").reverse().join("/");

export function ProfilePage({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const today = toDateKey(new Date());
  const history = useApi<DayTotal[]>(`/history?profileId=${profile.id}&from=${addDays(today, -6)}&to=${today}`, NO_DAYS);
  const weights = useApi<Weight[]>(`/profiles/${profile.id}/weights`, NO_WEIGHTS);
  const [name, setName] = useState(profile.name);
  const [goal, setGoal] = useState(String(profile.dailyGoal));
  const [kg, setKg] = useState("");

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api(`/profiles/${profile.id}`, "PUT", { name, dailyGoal: Number(goal) }))) onSaved();
  }

  async function addWeight(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api(`/profiles/${profile.id}/weights`, "POST", { date: today, kg: Number(kg) }))) {
      setKg("");
      weights.reload();
    }
  }

  return (
    <>
      <form onSubmit={saveProfile}>
        <h2>Perfil</h2>
        <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label>Meta diária (kcal)<input type="number" min="1200" max="6000" value={goal} onChange={(e) => setGoal(e.target.value)} required /></label>
        <button className="primary">Salvar</button>
      </form>
      <section>
        <h2>Últimos 7 dias</h2>
        {history.error && <p className="error">{history.error}</p>}
        {history.data.map((d) => <div key={d.date} className="row between item"><span>{br(d.date)}</span><span>{d.kcal} kcal</span></div>)}
        {!history.data.length && <small>Nenhum lançamento ainda.</small>}
      </section>
      <form onSubmit={addWeight}>
        <h2>Peso</h2>
        <input type="number" inputMode="decimal" step="0.1" min="30" max="400" placeholder="Peso de hoje (kg)" value={kg} onChange={(e) => setKg(e.target.value)} required />
        <button className="primary">Registrar</button>
        {weights.data.map((w) => <div key={w.id} className="row between item"><span>{br(w.date)}</span><span>{w.kg} kg</span></div>)}
      </form>
    </>
  );
}
