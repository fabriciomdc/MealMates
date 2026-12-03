import { Button, Text } from "@mantine/core";
import type { AuthConfig } from "@mealmates/shared";
import { useEffect, useRef } from "react";
import { api, useApi, useSave } from "../api.ts";
import { Logo } from "../components/Logo.tsx";
import { ErrorNote } from "../components/ui.tsx";

type GoogleId = {
  initialize(options: { client_id: string; callback: (r: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: Record<string, unknown>): void;
};
declare global {
  interface Window { google?: { accounts: { id: GoogleId } } }
}

const GSI = "https://accounts.google.com/gsi/client";

export function Login({ onDone }: { onDone: () => void }) {
  const config = useApi<AuthConfig>("/auth/config");
  const { save, error, busy } = useSave();
  const button = useRef<HTMLDivElement>(null);
  const clientId = config.data?.googleClientId;

  async function enter(path: string, body: unknown) {
    if (await save(() => api(path, "POST", body))) onDone();
  }

  useEffect(() => {
    if (!clientId) return;
    function render() {
      const id = window.google?.accounts.id;
      if (!id || !button.current) return;
      id.initialize({ client_id: clientId!, callback: (r) => void enter("/auth/google", { credential: r.credential }) });
      id.renderButton(button.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", locale: "pt-BR", width: 280 });
    }
    if (window.google) return render();
    const script = document.createElement("script");
    script.src = GSI;
    script.async = true;
    script.onload = render;
    document.head.append(script);
    return () => { script.onload = null; };
  }, [clientId]);

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-4.5 overflow-y-auto px-7 py-8 text-center">
      <Logo />
      <p>Bem-vindo! Entre para ver o seu diário</p>
      <ErrorNote message={config.error} onRetry={config.reload} />
      <ErrorNote message={error} />
      <div ref={button} className="min-h-11 [color-scheme:light]" />
      {config.data && !clientId && <Text size="13px" c="dimmed">O login com Google ainda não foi configurado.</Text>}
      {config.data?.devLogin && (
        <Button variant="default" className="flex-none" disabled={busy} onClick={() => enter("/auth/dev", {})}>Entrar em modo de desenvolvimento</Button>
      )}
      <Text size="13px" c="dimmed">Acesso só para contas convidadas</Text>
    </main>
  );
}
