import { useCallback, useEffect, useState } from "react";

export const SIGNED_OUT = "mealmates:signed-out";
const DATA_CHANGED = "mealmates:data-changed";

export const notifyDataChanged = () => window.dispatchEvent(new Event(DATA_CHANGED));

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Sem conexão. Confira a internet e tente de novo.");
  }
  if (res.ok) return res.json() as Promise<T>;
  const detail = (await res.json().catch(() => null)) as { error?: unknown } | null;
  if (res.status === 401 && !path.startsWith("/auth/")) window.dispatchEvent(new Event(SIGNED_OUT));
  throw new Error(typeof detail?.error === "string" ? detail.error : "Não foi possível concluir. Confira os dados.");
}

export function useApi<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error: string }>({ path, error: "" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    api<T>(path)
      .then((data) => {
        if (active) setState({ path, data, error: "" });
      })
      .catch((e: Error) => {
        if (active) setState((s) => ({ path, data: s.path === path ? s.data : undefined, error: e.message }));
      });
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    window.addEventListener(DATA_CHANGED, reload);
    return () => window.removeEventListener(DATA_CHANGED, reload);
  }, [reload]);
  const fresh = state.path === path;
  return { data: fresh ? state.data : undefined, error: fresh ? state.error : "", reload };
}

export function useSave() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { save, error, busy };
}
