import { toDateKey } from "@mealmates/shared";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "../api.ts";
import { ErrorNote, Header, Icon } from "../components/ui.tsx";

export type ChatMessage = { role: "user" | "assistant"; text: string };

const IDEAS = ["O que comi hoje e quanto falta?", "Sugira um lanche de uns 200 kcal", "Crie uma receita de patê de frango"];

export function Assistant({ messages, onMessages }: { messages: ChatMessage[]; onMessages: (m: ChatMessage[]) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages, busy]);

  async function send(question: string) {
    const next: ChatMessage[] = [...messages, { role: "user", text: question }];
    onMessages(next);
    setText("");
    setBusy(true);
    setError("");
    try {
      const res = await api<{ reply: string }>("/assistant", "POST", { today: toDateKey(new Date()), messages: next.slice(-20) });
      onMessages([...next, { role: "assistant", text: res.reply }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const question = text.trim();
    if (question && !busy) void send(question);
  }

  return (
    <>
      <Header title="Assistente" subtitle="Calorias, receitas e o seu dia" />
      <div className="content chat">
        {messages.length === 0 && (
          <div className="stack">
            <p className="muted empty">Pergunte ou peça para registrar o que você comeu. As calorias são estimativas.</p>
            {IDEAS.map((idea) => (
              <button key={idea} className="chip idea" onClick={() => void send(idea)} disabled={busy}>{idea}</button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <p key={i} className={`bubble ${m.role}`}>{m.text}</p>
        ))}
        {busy && <p className="bubble assistant" role="status">Pensando…</p>}
        <ErrorNote message={error} />
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva aqui" maxLength={2000} aria-label="Mensagem" />
        <button className="primary send" disabled={busy || !text.trim()} aria-label="Enviar"><Icon name="next" /></button>
      </form>
    </>
  );
}
