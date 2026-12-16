import type { Profile } from "@mealmates/shared";
import { useEffect, useState } from "react";
import { api, SIGNED_OUT, useApi } from "./api.ts";
import { ErrorNote, Icon } from "./components/ui.tsx";
import { Assistant, type ChatMessage } from "./pages/Assistant.tsx";
import { Login } from "./pages/Login.tsx";
import { Plan } from "./pages/Plan.tsx";
import { ProfilePage } from "./pages/ProfilePage.tsx";
import { Recipes } from "./pages/Recipes.tsx";
import { Today } from "./pages/Today.tsx";
import { useTheme } from "./theme.ts";

const TABS = ["Hoje", "Plano", "Receitas", "Assistente", "Perfil"] as const;

export function App() {
  const [theme, setTheme] = useTheme();
  const [session, setSession] = useState(0);
  const [signedOut, setSignedOut] = useState(false);

  useEffect(() => {
    const leave = () => setSignedOut(true);
    window.addEventListener(SIGNED_OUT, leave);
    return () => window.removeEventListener(SIGNED_OUT, leave);
  }, []);

  if (signedOut) return <Login onDone={() => { setSignedOut(false); setSession((s) => s + 1); }} />;

  async function logout() {
    await api("/auth/logout", "POST", {});
    setSignedOut(true);
  }

  return <Home key={session} theme={theme} onTheme={setTheme} onLogout={logout} />;
}

type HomeProps = Pick<Parameters<typeof ProfilePage>[0], "theme" | "onTheme" | "onLogout">;

function Home(props: HomeProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Hoje");
  const [chat, setChat] = useState<ChatMessage[]>([]); // a conversa sobrevive à troca de aba
  const { data: profile, error, reload } = useApi<Profile>("/me");

  if (!profile) {
    return (
      <main className="center">
        {error ? <ErrorNote message={error} onRetry={reload} /> : <p role="status">Carregando…</p>}
      </main>
    );
  }

  return (
    <>
      <main>
        {tab === "Hoje" && <Today profile={profile} />}
        {tab === "Plano" && <Plan goal={profile.dailyGoal} />}
        {tab === "Receitas" && <Recipes />}
        {tab === "Assistente" && <Assistant messages={chat} onMessages={setChat} />}
        {tab === "Perfil" && <ProfilePage profile={profile} onSaved={reload} {...props} />}
      </main>
      <nav>
        {TABS.map((t) => (
          <button key={t} aria-current={t === tab ? "page" : undefined} onClick={() => setTab(t)}>
            <Icon name={t} />
            {t}
          </button>
        ))}
      </nav>
    </>
  );
}
