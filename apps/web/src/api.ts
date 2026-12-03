import { useCallback, useEffect, useState } from "react";

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new Error("Sessão expirada. Recarregue a página para entrar.");
  if (!res.ok) throw new Error("Não foi possível concluir. Confira os dados e a conexão.");
  return res.json() as Promise<T>;
}

export function useApi<T>(path: string, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setData(initial);
    api<T>(path)
      .then((d) => { if (active) { setData(d); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
    // `initial` é só o valor vazio
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}

/** Executa uma gravação e mostra o erro, se houver. */
export async function save(action: () => Promise<unknown>): Promise<boolean> {
  try {
    await action();
    return true;
  } catch (e) {
    alert((e as Error).message);
    return false;
  }
}
