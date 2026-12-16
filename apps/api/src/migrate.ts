import { readdir, readFile } from "node:fs/promises";

export type SqlClient = {
  run: (sql: string) => Promise<unknown>;
  names: () => Promise<string[]>;
};

const FOLDER = new URL("../../../packages/db/migrations/", import.meta.url);

export async function migrate(client: SqlClient) {
  await client.run("CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)");
  const applied = new Set(await client.names());
  for (const name of (await readdir(FOLDER)).sort()) {
    if (applied.has(name)) continue;
    const sql = await readFile(new URL(name, FOLDER), "utf8");
    await client.run(`BEGIN; ${sql}; INSERT INTO _migrations (name) VALUES ('${name}'); COMMIT;`);
    console.log("Migração aplicada:", name);
  }
}
