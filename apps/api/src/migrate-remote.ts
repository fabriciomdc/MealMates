import { Client } from "@neondatabase/serverless";
import { migrate } from "./migrate.ts";

const client = new Client(process.env.DATABASE_URL);
await client.connect();
try {
  await migrate({
    run: (sql) => client.query(sql),
    names: async () => (await client.query("SELECT name FROM _migrations")).rows.map((row) => row.name),
  });
} finally {
  await client.end();
}
