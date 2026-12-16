import { ActionIcon, Button, Paper, Text, TextInput } from "@mantine/core";
import { toDateKey } from "@mealmates/shared";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { api, notifyDataChanged } from "../api.ts";
import { ErrorNote, Icon } from "./ui.tsx";

export type ChatMessage = { role: "user" | "assistant"; text: string };

const IDEAS = [
  "O que comi hoje e quanto falta?",
  "Sugira um lanche de uns 200 kcal",
  "Crie uma receita de patê de frango",
];

type Props = { messages: ChatMessage[]; onMessages: (m: ChatMessage[]) => void };

export function AssistantChat({ messages, onMessages }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  async function send(question: string) {
    const next: ChatMessage[] = [...messages, { role: "user", text: question }];
    onMessages(next);
    setText("");
    setBusy(true);
    setError("");
    try {
      const res = await api<{ reply: string; changed: boolean }>("/assistant", "POST", {
        today: toDateKey(new Date()),
        messages: next.slice(-20),
      });
      onMessages([...next, { role: "assistant", text: res.reply }]);
      if (res.changed) notifyDataChanged();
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
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-2">
        {messages.length === 0 && (
          <div className="flex flex-col gap-3">
            <Text c="dimmed" ta="center" className="p-6">
              Pergunte ou peça para registrar o que você comeu. As calorias são estimativas.
            </Text>
            {IDEAS.map((idea) => (
              <Button
                key={idea}
                variant="default"
                className="flex-none"
                onClick={() => void send(idea)}
                disabled={busy}
              >
                {idea}
              </Button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <Paper
            key={i}
            component="p"
            className={`max-w-[86%] whitespace-pre-wrap break-words px-3.5 py-2.5 text-[15px] ${m.role === "user" ? "self-end !border-prim !bg-prim !text-white" : "self-start"}`}
          >
            {m.text}
          </Paper>
        ))}
        {busy && (
          <Paper component="p" role="status" className="self-start px-3.5 py-2.5 text-[15px]">
            Pensando…
          </Paper>
        )}
        <ErrorNote message={error} />
        <div ref={end} />
      </div>
      <form className="flex flex-none gap-2 pt-2 pb-[env(safe-area-inset-bottom)]" onSubmit={submit}>
        <TextInput
          className="min-w-0 flex-1"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreva aqui"
          maxLength={2000}
          aria-label="Mensagem"
        />
        <ActionIcon type="submit" size={46} radius="xl" disabled={busy || !text.trim()} aria-label="Enviar">
          <Icon name="next" />
        </ActionIcon>
      </form>
    </>
  );
}
