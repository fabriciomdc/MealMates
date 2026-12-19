import { Loader, MantineProvider, UnstyledButton } from "@mantine/core";
import type { Profile } from "@mealmates/shared";
import { useEffect, useState } from "react";
import { api, SIGNED_OUT, useApi } from "./api.ts";
import { Assistant } from "./components/assistant.tsx";
import { Avatar } from "./components/avatar.tsx";
import { LogoMark } from "./components/logo.tsx";
import { ErrorNote, Icon } from "./components/ui.tsx";
import { theme as mantineTheme } from "./mantine-theme.ts";
import { HistoryPage } from "./pages/history-page.tsx";
import { Login } from "./pages/login.tsx";
import { Plan } from "./pages/plan.tsx";
import { ProfilePage } from "./pages/profile-page.tsx";
import { Recipes } from "./pages/recipes.tsx";
import { Today } from "./pages/today.tsx";
import { useTheme } from "./theme.ts";

const TABS = ["Hoje", "Plano", "Receitas", "Histórico", "Perfil"] as const;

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

  if (signedOut)
    return (
      <Login
        onDone={() => {
          setSignedOut(false);
          setSession((s) => s + 1);
        }}
      />
    );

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
        {tab === "Plano" && <Plan profile={profile} onSaved={reload} />}
        {tab === "Receitas" && <Recipes />}
        {tab === "Histórico" && <HistoryPage profile={profile} />}
        {tab === "Perfil" && <ProfilePage profile={profile} onSaved={reload} {...props} />}
        <div className="h-20 flex-none" />
      </main>
      <nav className="flex gap-1 border-t border-line bg-card px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] desk:-order-1 desk:w-58 desk:flex-none desk:flex-col desk:overflow-y-auto desk:border-t-0 desk:border-r desk:px-3.5 desk:py-[22px]">
        <div className="hidden items-center gap-2.5 px-1.5 pb-3.5 desk:flex">
          <LogoMark width={44} />
          <span className="font-display text-2xl font-bold">
            <span className="text-[var(--word1)]">meal</span>
            <span className="text-[var(--word2)]">mates</span>
          </span>
        </div>
        {TABS.map((t) => (
          <UnstyledButton
            key={t}
            aria-current={t === tab ? "page" : undefined}
            onClick={() => setTab(t)}
            className="flex h-[54px] flex-1 flex-col items-center justify-center gap-[3px] rounded-2xl text-xs font-medium text-muted aria-[current=page]:bg-soft aria-[current=page]:font-bold aria-[current=page]:text-accent desk:h-12 desk:flex-none desk:flex-row desk:justify-start desk:gap-3 desk:px-3.5 desk:text-[15px]"
          >
            <Icon name={t} size={24} active={t === tab} />
            {t}
          </UnstyledButton>
        ))}
        <UnstyledButton
          onClick={() => setTab("Perfil")}
          aria-label="Abrir meu perfil"
          className="mt-auto hidden items-center gap-2.5 rounded-[18px] border border-line p-2.5 desk:flex"
        >
          <Avatar id={profile.avatar} size={44} />
          <span className="flex min-w-0 flex-col">
            <strong className="truncate text-sm">{profile.name}</strong>
            <span className="truncate text-xs text-muted">{profile.email}</span>
          </span>
        </UnstyledButton>
      </nav>
      <Assistant />
    </div>
  );
}
