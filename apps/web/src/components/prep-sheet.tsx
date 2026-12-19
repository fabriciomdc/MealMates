import { List, Text } from "@mantine/core";
import { PREP_SHEETS } from "@mealmates/shared";
import type { ReactNode } from "react";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="rounded-2xl border border-line p-3">
      <summary className="min-h-6 cursor-pointer text-sm font-bold">{title}</summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

export function PrepSheetBlocks({ week }: { week: number }) {
  const sheet = PREP_SHEETS[week]!;
  const lists = [
    ["🧊 Pode congelar", sheet.freeze],
    ["✅ Pode deixar pronto na geladeira", sheet.ready],
    ["🔪 Pode deixar cortado", sheet.cut],
    ["⏱️ Só na hora", sheet.fresh],
  ] as const;

  return (
    <div className="mt-3 grid items-start gap-2 desk:grid-cols-2">
      <Block title="🛒 O que vai precisar">
        <div className="flex flex-col gap-2">
          {sheet.need.map(({ group, items }) => (
            <div key={group}>
              <Text size="13px" fw={700} c="var(--accent)">
                {group}
              </Text>
              <Text size="13px" lh={1.5}>
                {items}
              </Text>
            </div>
          ))}
        </div>
      </Block>
      {lists.map(([title, items]) => (
        <Block key={title} title={title}>
          <List size="sm" spacing={4}>
            {items.map((item) => (
              <List.Item key={item}>{item}</List.Item>
            ))}
          </List>
        </Block>
      ))}
    </div>
  );
}
