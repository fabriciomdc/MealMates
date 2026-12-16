export type Env = {
  DB: D1Database;
  GOOGLE_CLIENT_ID: string;
  ALLOWED_EMAILS?: string;
  SESSION_SECRET?: string;
  DEV_BYPASS_AUTH?: string;
};
