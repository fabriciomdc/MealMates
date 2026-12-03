export const MEALS = ["cafe", "almoco", "lanche", "jantar", "sobremesa"] as const;
export type Meal = (typeof MEALS)[number];
export const MEAL_LABELS: Record<Meal, string> = { cafe: "Café da manhã", almoco: "Almoço", lanche: "Lanche", jantar: "Jantar", sobremesa: "Sobremesa" };

export type PlanItem = { meal: Meal; name: string; kcal: number };

const D = {
  cuscuz: ["Cuscuz com 2 ovos e fruta", 380],
  pao: ["Pão francês com patê e fruta", 330],
  tapioca: ["Tapioca de frango e queijo e fruta", 370],
  vitamina: ["Vitamina de mamão, aveia e chia + 1 ovo", 340],
  crepioca: ["Crepioca com patê e fruta", 400],
  panqueca: ["Panqueca de maçã", 300],
  omelete: ["Omelete com queijo e fruta", 340],
  aBranco: ["Frango ao molho branco, arroz, feijão e legumes", 500],
  aPaleta: ["Paleta desfiada, arroz ou macaxeira, feijão e legumes", 580],
  aLombo: ["Lombo desfiado, arroz ou farofa, feijão e legumes", 530],
  aGrelhado: ["Frango grelhado, arroz, feijão e legumes", 515],
  aEsc: ["Escondidinho de macaxeira e legumes", 550],
  aPure: ["Frango, purê de batata, pouco arroz e legumes", 530],
  lPastel: ["1 pastel de Rap10 + fruta", 350],
  lAveia: ["Aveia adormecida", 230],
  lVit: ["Vitamina de goiaba", 230],
  lBol: ["3 bolinhas de queijo", 300],
  jPaleta: ["Paleta desfiada, farofa de cuscuz e legumes", 450],
  jBranco: ["Frango ao molho branco, arroz e legumes", 430],
  jPaletaPao: ["Paleta no pão francês e legumes", 420],
  jPaletaBri: ["Paleta no brioche com molho", 450],
  jPasteis: ["2 pastéis de Rap10", 500],
  jLombo: ["Lombo desfiado, farofa e legumes", 450],
  jLomboPao: ["Lombo no pão e legumes", 420],
  jBurger: ["Hambúrguer de frango no pão francês e legumes", 480],
  jBurgerBri: ["Hambúrguer de frango no brioche", 480],
  jBol: ["5 bolinhas de queijo com molho", 500],
  fruta: ["1 fruta", 90],
} as const;

type Key = keyof typeof D;

const day = (...keys: Key[]): PlanItem[] =>
  keys.map((key, i) => ({ meal: MEALS[i]!, name: D[key][0], kcal: D[key][1] }));

/** 4 semanas, de segunda a domingo. Valores estimados por porção. */
export const MONTH_PLAN: PlanItem[][][] = [
  [
    day("cuscuz", "aBranco", "lPastel", "jPaleta", "fruta"),
    day("pao", "aPaleta", "lAveia", "jBranco", "fruta"),
    day("tapioca", "aBranco", "lPastel", "jPaletaPao", "fruta"),
    day("vitamina", "aPaleta", "lVit", "jPasteis", "fruta"),
    day("crepioca", "aGrelhado", "lAveia", "jPaletaBri", "fruta"),
    day("panqueca", "aEsc", "lPastel", "jBranco", "fruta"),
    day("omelete", "aPure", "lAveia", "jPasteis", "fruta"),
  ],
  [
    day("cuscuz", "aLombo", "lBol", "jBurger", "fruta"),
    day("pao", "aGrelhado", "lAveia", "jLombo", "fruta"),
    day("tapioca", "aLombo", "lVit", "jBol", "fruta"),
    day("vitamina", "aEsc", "lBol", "jBurger", "fruta"),
    day("crepioca", "aGrelhado", "lAveia", "jLomboPao", "fruta"),
    day("panqueca", "aLombo", "lVit", "jBurgerBri", "fruta"),
    day("omelete", "aPure", "lAveia", "jBol", "fruta"),
  ],
  [
    day("cuscuz", "aPaleta", "lAveia", "jBranco", "fruta"),
    day("pao", "aBranco", "lPastel", "jPaletaPao", "fruta"),
    day("tapioca", "aGrelhado", "lVit", "jPasteis", "fruta"),
    day("vitamina", "aPaleta", "lAveia", "jBranco", "fruta"),
    day("crepioca", "aPure", "lPastel", "jPaletaBri", "fruta"),
    day("panqueca", "aEsc", "lVit", "jPaleta", "fruta"),
    day("omelete", "aPaleta", "lAveia", "jPasteis", "fruta"),
  ],
  [
    day("cuscuz", "aGrelhado", "lBol", "jLombo", "fruta"),
    day("pao", "aLombo", "lVit", "jBurger", "fruta"),
    day("tapioca", "aEsc", "lAveia", "jBol", "fruta"),
    day("vitamina", "aLombo", "lBol", "jBurgerBri", "fruta"),
    day("crepioca", "aGrelhado", "lAveia", "jLomboPao", "fruta"),
    day("panqueca", "aLombo", "lVit", "jBol", "fruta"),
    day("omelete", "aPure", "lAveia", "jBurger", "fruta"),
  ],
];
