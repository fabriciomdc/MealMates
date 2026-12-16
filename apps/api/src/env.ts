export type Env = {
  DB: D1Database;
  GOOGLE_CLIENT_ID: string;
  /** e-mails convidados, separados por vírgula (secret) */
  ALLOWED_EMAILS?: string;
  /** assina o cookie de sessão; mínimo de 32 caracteres (secret) */
  SESSION_SECRET?: string;
  DEV_BYPASS_AUTH?: string;
  /** chave gratuita do Google AI Studio, para o chat do app (secret) */
  GEMINI_API_KEY?: string;
  /** modelo do Gemini; padrão gemini-flash-latest */
  GEMINI_MODEL?: string;
  /** fuso usado para "hoje" no conector; padrão America/Sao_Paulo */
  APP_TIMEZONE?: string;
};
