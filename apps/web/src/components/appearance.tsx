import { Switch } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import type { Theme } from "../theme.ts";

export function Appearance({ theme, onTheme }: { theme: Theme; onTheme: (theme: Theme) => void }) {
  const systemDark = useMediaQuery(
    "(prefers-color-scheme: dark)",
    window.matchMedia("(prefers-color-scheme: dark)").matches,
    { getInitialValueInEffect: false },
  );
  const follows = theme === "auto";
  const dark = follows ? systemDark : theme === "escuro";
  const styles = { body: { justifyContent: "space-between", alignItems: "center" }, label: { paddingInlineStart: 0 } };

  return (
    <div className="flex flex-col gap-3.5">
      <Switch
        size="sm"
        labelPosition="left"
        styles={styles}
        label="Seguir o sistema"
        checked={follows}
        onChange={(e) => onTheme(e.currentTarget.checked ? "auto" : systemDark ? "escuro" : "claro")}
      />
      <Switch
        size="sm"
        labelPosition="left"
        styles={styles}
        label="Modo escuro"
        checked={dark}
        disabled={follows}
        onChange={(e) => onTheme(e.currentTarget.checked ? "escuro" : "claro")}
      />
    </div>
  );
}
