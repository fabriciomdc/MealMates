import { ActionIcon, Button, createTheme, NativeSelect, Paper, Textarea, TextInput } from "@mantine/core";

const field = {
  radius: "14px",
  styles: {
    input: { minHeight: 46, fontSize: 16, backgroundColor: "var(--card)", borderColor: "var(--line)" },
    label: { fontSize: 13, fontWeight: 600, color: "var(--muted)", marginBottom: 6 },
  },
};

export const theme = createTheme({
  fontFamily: "Inter, system-ui, sans-serif",
  headings: { fontFamily: "Fredoka, Inter, sans-serif" },
  primaryColor: "mealmates",
  primaryShade: { light: 6, dark: 7 },
  colors: {
    mealmates: [
      "#ecebff",
      "#e2e3fb",
      "#c7d2fe",
      "#aebdff",
      "#8ea2ff",
      "#6f6ae9",
      "#4f46e5",
      "#5b5bd6",
      "#333875",
      "#241d63",
    ],
  },
  components: {
    Button: Button.extend({ defaultProps: { radius: 24, h: 48 } }),
    ActionIcon: ActionIcon.extend({ defaultProps: { radius: "xl", size: 44 } }),
    Paper: Paper.extend({ defaultProps: { radius: 18, withBorder: true, bg: "var(--card)" } }),
    TextInput: TextInput.extend({ defaultProps: field }),
    NativeSelect: NativeSelect.extend({ defaultProps: field }),
    Textarea: Textarea.extend({ defaultProps: field }),
  },
});
