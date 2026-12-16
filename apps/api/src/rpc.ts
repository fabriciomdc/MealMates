/** Servidor MCP mínimo (JSON-RPC 2.0 sobre HTTP), sem dependências e sem estado. */
export type ToolDef<C> = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean };
  run: (args: unknown, ctx: C) => Promise<unknown>;
};

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const fail = (id: unknown, code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

export function errorText(error: unknown): string {
  const issues = (error as { issues?: { path: (string | number)[]; message: string }[] } | null)?.issues;
  if (Array.isArray(issues)) return issues.map((i) => `${i.path.join(".") || "entrada"}: ${i.message}`).join("; ");
  return error instanceof Error ? error.message : "Erro inesperado";
}

/** Devolve a resposta, ou null quando a mensagem é uma notificação. */
export async function handleRpc<C>(
  msg: unknown,
  tools: ToolDef<C>[],
  ctx: C,
  instructions?: string,
): Promise<object | null> {
  if (typeof msg !== "object" || msg === null || (msg as { jsonrpc?: unknown }).jsonrpc !== "2.0") {
    return fail(null, -32600, "Requisição inválida");
  }
  const { id, method, params } = msg as { id?: unknown; method?: unknown; params?: Record<string, unknown> };
  if (typeof method !== "string") return fail(id, -32600, "Requisição inválida");
  if (id === undefined) return null; // notificação, ex.: notifications/initialized

  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  switch (method) {
    case "initialize": {
      const asked = params?.protocolVersion;
      return ok({
        protocolVersion: typeof asked === "string" && VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "mealmates", version: "1.0.0" },
        ...(instructions ? { instructions } : {}),
      });
    }
    case "ping":
      return ok({});
    case "tools/list":
      return ok({
        tools: tools.map(({ name, description, inputSchema, annotations }) => ({ name, description, inputSchema, annotations })),
      });
    case "tools/call": {
      const tool = tools.find((t) => t.name === params?.name);
      if (!tool) return fail(id, -32602, "Ferramenta desconhecida");
      try {
        const result = await tool.run(params?.arguments ?? {}, ctx);
        return ok({ content: [{ type: "text", text: JSON.stringify(result) }] });
      } catch (error) {
        return ok({ content: [{ type: "text", text: errorText(error) }], isError: true });
      }
    }
    default:
      return fail(id, -32601, "Método não encontrado");
  }
}
