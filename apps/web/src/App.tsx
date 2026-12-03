import { Loader, MantineProvider, UnstyledButton } from "@mantine/core";
import type { Profile } from "@mealmates/shared";
import { useEffect, useState } from "react";
import { api, SIGNED_OUT, useApi } from "./api.ts";
import { ErrorNote, Icon } from "./components/ui.tsx";
import { Login } from "./pages/Login.tsx";
import { Plan } from "./pages/Plan.tsx";
import { ProfilePage } from "./pages/ProfilePage.tsx";
import { Recipes } from "./pages/Recipes.tsx";
import { Today } from "./pages/Today.tsx";
import { theme as mantineTheme } from "./mantine-theme.ts";
import { useTheme } from "./theme.ts";

const TABS = ["Hoje", "Plano", "Receitas", "Perfil"] as const;

export function App() {
  const [theme, setTheme, scheme] = useTheme();

  return (
    <MantineProvider theme={mantineTheme} forceColorScheme={scheme}>
      <Session theme={theme} onTheme={setTheme} />
    </MantineProvider>
  );
}

function Session({ theme, onTheme }: Pick<HomeProps, "theme" | "onTheme">) {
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

  return <Home key={session} theme={theme} onTheme={onTheme} onLogout={logout} />;
}

type HomeProps = Pick<Parameters<typeof ProfilePage>[0], "theme" | "onTheme" | "onLogout">;

function Home(props: HomeProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Hoje");
  const { data: profile, error, reload } = useApi<Profile>("/me");

  if (!profile) {
    return (
      <main className="flex h-dvh flex-col items-center justify-center p-6">
        {error ? <ErrorNote message={error} onRetry={reload} /> : <Loader role="status" aria-label="Carregando" />}
      </main>
    );
  }

  return (
    <div className="mx-auto flex h-dvh max-w-[480px] flex-col desk:max-w-none desk:flex-row">
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {tab === "Hoje" && <Today profile={profile} />}
        {tab === "Plano" && <Plan goal={profile.dailyGoal} />}
        {tab === "Receitas" && <Recipes />}
        {tab === "Perfil" && <ProfilePage profile={profile} onSaved={reload} {...props} />}
      </main>
      <nav className="flex gap-1 border-t border-line bg-card px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] desk:-order-1 desk:w-58 desk:flex-none desk:flex-col desk:border-t-0 desk:border-r desk:px-3 desk:py-6">
        {TABS.map((t) => (
          <UnstyledButton
            key={t}
            aria-current={t === tab ? "page" : undefined}
            onClick={() => setTab(t)}
            className="flex h-[54px] flex-1 flex-col items-center justify-center gap-[3px] rounded-2xl text-xs font-medium text-muted aria-[current=page]:bg-soft aria-[current=page]:font-bold aria-[current=page]:text-accent desk:h-12 desk:flex-none desk:flex-row desk:justify-start desk:gap-3 desk:px-3.5 desk:text-[15px]"
          >
            <Icon name={t} />
            {t}
          </UnstyledButton>
        ))}
      </nav>
    </div>
  );
}
