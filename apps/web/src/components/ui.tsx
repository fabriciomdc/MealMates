import { ActionIcon, Alert, Button, SimpleGrid, Text, Title, type SimpleGridProps } from "@mantine/core";
import type { ReactNode } from "react";

const PATHS = {
  Hoje: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></>,
  Plano: <><rect x="4" y="5" width="16" height="16" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
  Receitas: <><path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z" /><path d="M5 17a3 3 0 013-3h11" /></>,
  Perfil: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 15-5 16 0" /></>,
  check: <path d="M5 12l5 5 9-10" />,
  swap: <path d="M4 9h13l-3-3M20 15H7l3 3" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  next: <path d="M9 5l7 7-7 7" />,
  back: <path d="M15 5l-7 7 7 7" />,
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export function Header({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="mx-auto flex w-full items-center gap-3 rounded-b-[28px] bg-header px-4 pt-[calc(18px+env(safe-area-inset-top))] pb-[18px] text-white desk:mt-6 desk:max-w-[960px] desk:rounded-3xl desk:px-6">
      {children}
      <div>
        <Title order={1} fz={22} lh={1.2}>{title}</Title>
        {subtitle && <span className="text-[13px]">{subtitle}</span>}
      </div>
    </header>
  );
}

export function Content({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className={`mx-auto flex w-full flex-auto shrink-0 flex-col gap-2.5 px-4 pt-3 pb-4 desk:px-6 desk:py-4 ${narrow ? "desk:max-w-[608px]" : "desk:max-w-[1008px]"}`}>
      {children}
    </div>
  );
}

type ChoicesProps<T extends string | number> = {
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
  cols: SimpleGridProps["cols"];
};

export function Choices<T extends string | number>({ options, value, onChange, cols }: ChoicesProps<T>) {
  return (
    <SimpleGrid cols={cols} spacing={6} verticalSpacing={6}>
      {options.map(([id, label]) => (
        <Button key={id} variant={id === value ? "filled" : "default"} c={id === value ? "white" : "var(--mantine-color-text)"}
          bd={id === value ? "1px solid var(--prim)" : "1px solid var(--line)"} h={44} radius={14} px={4} fz={13} aria-pressed={id === value} onClick={() => onChange(id)}>
          {label}
        </Button>
      ))}
    </SimpleGrid>
  );
}

type RoundButtonProps = { label: string; icon: IconName; onClick: () => void; disabled?: boolean; plain?: boolean };

export function RoundButton({ label, icon, onClick, disabled, plain }: RoundButtonProps) {
  return (
    <ActionIcon variant={plain ? "transparent" : "filled"} bg={plain ? "transparent" : "var(--soft)"} c="var(--accent)"
      aria-label={label} onClick={onClick} disabled={disabled}>
      <Icon name={icon} size={plain ? 18 : 20} />
    </ActionIcon>
  );
}

export function Loading() {
  return <Text role="status">Carregando…</Text>;
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <Alert color="var(--error)" variant="outline" radius={14} className="flex-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{message}</span>
        {onRetry && <Button variant="transparent" color="var(--error)" td="underline" onClick={onRetry}>Tentar de novo</Button>}
      </div>
    </Alert>
  );
}

export function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <ul>
      {rows.map(([label, value], index) => (
        <li key={index} className="flex justify-between gap-3 border-t border-line py-2 text-sm"><span>{label}</span><span>{value}</span></li>
      ))}
    </ul>
  );
}
