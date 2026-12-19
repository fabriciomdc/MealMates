import { ActionIcon, Alert, Button, Modal, SimpleGrid, type SimpleGridProps, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

const PATHS = {
  Hoje: (
    <>
      <path d="M5 3v5a2.5 2.5 0 005 0V3M7.5 3v18" />
      <path d="M19 21V3c-2.5 1.5-4 4.5-4 8v4h4" />
    </>
  ),
  Plano: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="4" />
      <path d="M4 10h16M9 3v4M15 3v4M8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17.5h.01M12 17.5h.01" />
    </>
  ),
  Receitas: (
    <>
      <path d="M7 14.8A4 4 0 017.6 7a4.8 4.8 0 018.8 0 4 4 0 01.6 7.8V19a2 2 0 01-2 2H9a2 2 0 01-2-2z" />
      <path d="M7 17h10" />
    </>
  ),
  Histórico: (
    <>
      <path d="M4 20h16" />
      <path d="M6 20v-6h3v6M11 20V5h3v15M16 20v-9h3v9" />
    </>
  ),
  Assistente: (
    <>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8.5 10h7" />
    </>
  ),
  Perfil: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 6.5 0 0115 0z" />
    </>
  ),
  check: <path d="M5 12l5 5 9-10" />,
  swap: <path d="M4 9h13l-3-3M20 15H7l3 3" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  next: <path d="M9 5l7 7-7 7" />,
  back: <path d="M15 5l-7 7 7 7" />,
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, active }: { name: IconName; size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

type HeaderProps = { title: string; subtitle?: string; children?: ReactNode; action?: ReactNode };

export function Header({ title, subtitle, children, action }: HeaderProps) {
  return (
    <header className="flex w-full flex-wrap items-center gap-3 rounded-b-[28px] bg-header px-4 pt-[calc(18px+env(safe-area-inset-top))] pb-[18px] text-white desk:mx-5 desk:mt-4 desk:w-auto desk:justify-between desk:rounded-3xl desk:px-6 desk:py-[18px]">
      {children}
      <div className="desk:mr-auto">
        <Title order={1} className="!text-[22px] !leading-tight desk:!text-[28px]">
          {title}
        </Title>
        {subtitle && <span className="text-[13px] desk:text-sm">{subtitle}</span>}
      </div>
      {action}
    </header>
  );
}

export function Content({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div
      className={`mx-auto flex w-full flex-auto shrink-0 flex-col gap-2.5 px-4 pt-3 pb-4 desk:gap-3.5 desk:px-5 desk:pt-4 desk:pb-5 ${narrow ? "desk:max-w-[608px]" : ""}`}
    >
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
        <Button
          key={id}
          variant={id === value ? "filled" : "default"}
          c={id === value ? "white" : "var(--mantine-color-text)"}
          bd={id === value ? "1px solid var(--prim)" : "1px solid var(--line)"}
          h={44}
          radius={14}
          px={4}
          fz={13}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
        >
          {label}
        </Button>
      ))}
    </SimpleGrid>
  );
}

type RoundButtonProps = { label: string; icon: IconName; onClick: () => void; disabled?: boolean; plain?: boolean };

export function RoundButton({ label, icon, onClick, disabled, plain }: RoundButtonProps) {
  return (
    <ActionIcon
      variant={plain ? "transparent" : "filled"}
      bg={plain ? "transparent" : "var(--soft)"}
      c="var(--accent)"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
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
        {onRetry && (
          <Button variant="transparent" color="var(--error)" td="underline" onClick={onRetry}>
            Tentar de novo
          </Button>
        )}
      </div>
    </Alert>
  );
}

export function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <ul>
      {rows.map(([label, value], index) => (
        <li key={index} className="flex justify-between gap-3 border-t border-line py-2 text-sm">
          <span>{label}</span>
          <span>{value}</span>
        </li>
      ))}
    </ul>
  );
}

export function FormModal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal
      opened
      onClose={onClose}
      title={title}
      size={480}
      radius={22}
      closeButtonProps={{ "aria-label": "Fechar", size: 44, radius: "xl" }}
      styles={{
        content: { background: "var(--card)" },
        header: { background: "var(--card)" },
        title: { fontWeight: 700, fontSize: 18 },
      }}
    >
      {children}
    </Modal>
  );
}

export function FormActions({ label, busy, onCancel }: { label: string; busy: boolean; onCancel?: () => void }) {
  return (
    <div className="flex flex-col gap-2.5 desk:flex-row-reverse">
      <Button type="submit" className="flex-none desk:self-start" disabled={busy}>
        {label}
      </Button>
      {onCancel && (
        <Button variant="default" className="flex-none" onClick={onCancel}>
          Cancelar
        </Button>
      )}
    </div>
  );
}
