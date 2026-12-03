import type { Profile } from "@mealmates/shared";
import { useState } from "react";
import { useApi } from "./api.ts";
import { Diary } from "./pages/Diary.tsx";
import { Plan } from "./pages/Plan.tsx";
import { ProfilePage } from "./pages/ProfilePage.tsx";
import { Recipes } from "./pages/Recipes.tsx";

const TABS = ["Hoje", "Plano", "Receitas", "Perfil"] as const;
const NONE: Profile[] = [];

function readProfile(): number {
  try { return Number(localStorage.getItem("profileId")) || 1; } catch { return 1; }
}

export function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Hoje");
  const [profileId, setProfileId] = useState(readProfile);
  const { data: profiles, error, reload } = useApi<Profile[]>("/profiles", NONE);
  const profile = profiles.find((p) => p.id === profileId) ?? profiles[0];

  function choose(id: number) {
    setProfileId(id);
    try { localStorage.setItem("profileId", String(id)); } catch { /* sem armazenamento */ }
  }

  return (
    <main>
      <header>
        <h1>MealMates</h1>
        <div className="row">
          {profiles.map((p) => (
            <button key={p.id} className={p.id === profile?.id ? "chip on" : "chip"} onClick={() => choose(p.id)}>{p.name}</button>
          ))}
        </div>
      </header>
      {error && <p className="error">{error}</p>}
      {!profile ? !error && <p>Carregando…</p> : (
        <>
          {tab === "Hoje" && <Diary key={profile.id} profile={profile} />}
          {tab === "Plano" && <Plan key={profile.id} profile={profile} />}
          {tab === "Receitas" && <Recipes />}
          {tab === "Perfil" && <ProfilePage key={profile.id} profile={profile} onSaved={reload} />}
        </>
      )}
      <nav>
        {TABS.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </nav>
    </main>
  );
}
