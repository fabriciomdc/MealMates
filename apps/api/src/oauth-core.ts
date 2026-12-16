/** Regras do OAuth que não dependem do framework (testáveis sozinhas). */

// Só o Claude (e testes locais) pode receber o código de autorização.
const REDIRECTS = [
  /^https:\/\/claude\.ai\/api\/mcp\/auth_callback$/,
  /^https:\/\/claude\.com\/api\/mcp\/auth_callback$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?\/[^#]*$/,
];

export function redirectAllowed(uri: unknown): uri is string {
  return typeof uri === "string" && uri.length <= 500 && REDIRECTS.some((re) => re.test(uri));
}

const base64url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

/** PKCE S256: o verifier enviado no token precisa gerar o challenge do início do login. */
export async function pkceMatches(verifier: string, challenge: string): Promise<boolean> {
  if (verifier.length < 43 || verifier.length > 128) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const expected = base64url(digest);
  if (expected.length !== challenge.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ challenge.charCodeAt(i);
  return diff === 0;
}

/** Escapa JSON para ir dentro de <script> sem fechar a tag. */
export const safeJson = (value: unknown) =>
  JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll("\u2028", "\\u2028").replaceAll("\u2029", "\\u2029");
