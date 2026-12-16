export const br = (key: string) => key.split("-").reverse().join("/");
export const weekday = (key: string) => {
  const text = new Date(`${key}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
export const num = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : null);
export const show = (v: number | null | undefined, unit: string) =>
  v == null ? "—" : `${v.toLocaleString("pt-BR")} ${unit}`;
