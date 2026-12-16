import assert from "node:assert/strict";
import { test } from "node:test";
import { pkceMatches, redirectAllowed, safeJson } from "./oauth-core.ts";
import { handleRpc, type ToolDef } from "./rpc.ts";

const verifier = "a".repeat(43);
const challenge = "ZtNPunH49FD35FWYhT5Tv8I7vRKQJ8uxMaL0_9eHjNA";

test("redirect só para o Claude e para localhost", () => {
  assert.ok(redirectAllowed("https://claude.ai/api/mcp/auth_callback"));
  assert.ok(redirectAllowed("https://claude.com/api/mcp/auth_callback"));
  assert.ok(redirectAllowed("http://localhost:6274/callback"));
  assert.ok(!redirectAllowed("https://claude.ai.evil.com/api/mcp/auth_callback"));
  assert.ok(!redirectAllowed("https://evil.com/api/mcp/auth_callback"));
  assert.ok(!redirectAllowed("http://localhost.evil.com/callback"));
  assert.ok(!redirectAllowed("http://claude.ai/api/mcp/auth_callback"));
  assert.ok(!redirectAllowed(undefined));
});

test("PKCE confere verifier e challenge", async () => {
  assert.ok(await pkceMatches(verifier, challenge));
  assert.ok(!(await pkceMatches("b".repeat(43), challenge)));
  assert.ok(!(await pkceMatches("curto", challenge)));
});

test("JSON em <script> não fecha a tag", () => {
  assert.ok(!safeJson({ x: "</script><b>" }).includes("<"));
});

const echo: ToolDef<{ user: string }> = {
  name: "echo",
  description: "eco",
  inputSchema: { type: "object", properties: {} },
  run: async (args, ctx) => ({ args, user: ctx.user }),
};
const boom: ToolDef<{ user: string }> = {
  ...echo,
  name: "boom",
  run: async () => {
    throw new Error("falhou");
  },
};
const call = (msg: unknown) => handleRpc(msg, [echo, boom], { user: "ana" }, "instruções");

test("MCP: initialize, lista e chamada de ferramenta", async () => {
  const init = (await call({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26" },
  })) as any;
  assert.equal(init.result.protocolVersion, "2025-03-26");
  assert.ok(init.result.capabilities.tools);
  assert.equal(init.result.instructions, "instruções");

  const list = (await call({ jsonrpc: "2.0", id: 2, method: "tools/list" })) as any;
  assert.deepEqual(
    list.result.tools.map((t: any) => t.name),
    ["echo", "boom"],
  );

  const ok = (await call({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "echo", arguments: { a: 1 } },
  })) as any;
  assert.deepEqual(JSON.parse(ok.result.content[0].text), { args: { a: 1 }, user: "ana" });
});

test("MCP: erros e notificações", async () => {
  assert.equal(await call({ jsonrpc: "2.0", method: "notifications/initialized" }), null);
  const bad = (await call({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "boom" } })) as any;
  assert.equal(bad.result.isError, true);
  const unknown = (await call({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "nada" } })) as any;
  assert.equal(unknown.error.code, -32602);
  const missing = (await call({ jsonrpc: "2.0", id: 6, method: "x" })) as any;
  assert.equal(missing.error.code, -32601);
  const invalid = (await call("oi")) as any;
  assert.equal(invalid.error.code, -32600);
});
