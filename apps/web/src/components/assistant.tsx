import { ActionIcon, Drawer } from "@mantine/core";
import { useState } from "react";
import { useDesktop } from "../use-desktop.ts";
import { AssistantChat, type ChatMessage } from "./assistant-chat.tsx";
import { Icon } from "./ui.tsx";

export function Assistant() {
  const desktop = useDesktop();
  const [opened, setOpened] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  return (
    <>
      <ActionIcon
        size={58}
        radius="xl"
        aria-label="Abrir o assistente"
        className="!fixed right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-100 shadow-lg desk:right-6 desk:bottom-6"
        onClick={() => setOpened(true)}
      >
        <Icon name="Assistente" size={26} />
      </ActionIcon>
      <Drawer
        opened={opened}
        onClose={() => setOpened(false)}
        keepMounted
        title="Assistente"
        position={desktop ? "right" : "bottom"}
        size={desktop ? 440 : "88dvh"}
        closeButtonProps={{ "aria-label": "Fechar", size: 44, radius: "xl" }}
        styles={{
          content: { background: "var(--bg)", display: "flex", flexDirection: "column" },
          header: { background: "var(--bg)" },
          title: { fontWeight: 700, fontSize: 18 },
          body: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" },
        }}
      >
        <AssistantChat messages={messages} onMessages={setMessages} />
      </Drawer>
    </>
  );
}
