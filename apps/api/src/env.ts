import type { Database } from "./database.ts";

export type Env = {
  DB: Database;
  GOOGLE_CLIENT_ID: string;
  ALLOWED_EMAILS?: string;
  SESSION_SECRET?: string;
  DEV_BYPASS_AUTH?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  APP_TIMEZONE?: string;
};
