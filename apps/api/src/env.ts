export type Env = {
  DB: D1Database;
  GOOGLE_CLIENT_ID: string;
  /** e-mails convidados, separados por vírgula (secret) */
  ALLOWED_EMAILS?: string;
  /** assina o cookie de sessão; mínimo de 32 caracteres (secret) */
  SESSION_SECRET?: string;
  DEV_BYPASS_AUTH?: string;
};
