import { Paper, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

export function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <Paper component="section" className="flex flex-col gap-3.5 p-5">
      <div>
        <Title order={2} fz={18}>
          {title}
        </Title>
        <Text size="13px" c="dimmed">
          {hint}
        </Text>
      </div>
      {children}
    </Paper>
  );
}

export function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-0.5">
          <Text component="dt" size="13px" c="dimmed">
            {label}
          </Text>
          <Text component="dd" fw={700}>
            {value}
          </Text>
        </div>
      ))}
    </dl>
  );
}
