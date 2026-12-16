import { execSync } from "node:child_process";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { build } from "esbuild";

const output = ".vercel/output";
const handler = `${output}/functions/api.func`;
const run = (command) => execSync(command, { stdio: "inherit" });

run("pnpm --filter @mealmates/web build");
if (process.env.DATABASE_URL) run("pnpm --filter @mealmates/api db:migrate");

await rm(output, { recursive: true, force: true });
await mkdir(handler, { recursive: true });
await cp("apps/web/dist", `${output}/static`, { recursive: true });

await build({
  entryPoints: ["apps/api/src/vercel.ts"],
  outfile: `${handler}/index.mjs`,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
});

const json = (path, value) => writeFile(path, JSON.stringify(value, null, 2));

await json(`${handler}/.vc-config.json`, {
  runtime: "nodejs22.x",
  handler: "index.mjs",
  launcherType: "Nodejs",
  shouldAddHelpers: false,
  maxDuration: 60,
});

await json(`${output}/config.json`, {
  version: 3,
  routes: [
    {
      src: "/(.*)",
      headers: {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
        "Strict-Transport-Security": "max-age=31536000",
        "X-Robots-Tag": "noindex, nofollow",
      },
      continue: true,
    },
    { src: "/api/(.*)", dest: "/api" },
    { src: "/.well-known/(.*)", dest: "/api" },
    { handle: "filesystem" },
    { src: "/(.*)", dest: "/index.html" },
  ],
});
