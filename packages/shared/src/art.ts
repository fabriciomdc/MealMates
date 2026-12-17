export type DishArt = "burger" | "drink" | "bread" | "jar" | "wrap" | "bowl" | "plate" | "egg" | "fruit";

const RULES: readonly (readonly [RegExp, DishArt])[] = [
  [/hamb[uú]rguer/i, "burger"],
  [/^1 fruta/i, "fruit"],
  [/bolinha/i, "bowl"],
  [/^(vitamina|whey)/i, "drink"],
  [/^p[aã]o/i, "bread"],
  [/^(pat[eê]|molho)/i, "jar"],
  [/tapioca|crepioca|past[eé]/i, "wrap"],
  [/aveia|cuscuz|pipoca|farofa/i, "bowl"],
  [/arroz|pur[eê]|frango|paleta|carne|patinho/i, "plate"],
  [/ovo|omelete/i, "egg"],
];

export function dishArt(name: string): DishArt {
  return RULES.find(([pattern]) => pattern.test(name))?.[1] ?? "plate";
}
