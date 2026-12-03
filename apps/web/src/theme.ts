import { useEffect, useState } from "react";
import { useStored } from "./storage.ts";

export type Theme = "auto" | "claro" | "escuro";

export function useTheme() {
  const [theme, setTheme] = useStored<Theme>("mm:tema", "auto");
  const [scheme, setScheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function apply() {
      const dark = theme === "escuro" || (theme === "auto" && media.matches);
      setScheme(dark ? "dark" : "light");
      document.documentElement.dataset.theme = dark ? "escuro" : "claro";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#2a2e68" : "#4f46e5");
    }
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
  return [theme, setTheme, scheme] as const;
}
