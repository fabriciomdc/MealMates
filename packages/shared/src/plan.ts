export const MEALS = ["cafe", "almoco", "lanche", "jantar", "sobremesa"] as const;
export type Meal = (typeof MEALS)[number];
export const MEAL_LABELS: Record<Meal, string> = { cafe: "Café da manhã", almoco: "Almoço", lanche: "Lanche", jantar: "Jantar", sobremesa: "Sobremesa" };

export type PlanItem = { meal: Meal; name: string; kcal: number };

type Dish = readonly [name: string, kcal: number];

/** Valores estimados por porção. */
const CAFE: Dish[] = [
  ["Pão francês com patê e fruta", 330],
  ["Aveia adormecida + 1 ovo cozido", 305],
  ["Vitamina de mamão, aveia e chia + 1 ovo cozido", 340],
  ["Vitamina de mamão, aveia, chia e whey", 330],
  ["Vitamina de mamão, banana e whey + 1 ovo cozido", 350],
  ["Cuscuz com 2 ovos e fruta", 380],
  ["Tapioca de frango e queijo e fruta", 370],
  ["Crepioca com patê e fruta", 400],
  ["Omelete com queijo e fruta", 340],
  ["Pão francês com ovo e queijo e fruta", 350],
];

const ALMOCO: Dish[] = [
  ["Frango ao molho branco leve, arroz e legumes", 550],
  ["Paleta suína desfiada, arroz, feijão e legumes", 580],
  ["Patinho moído com cenoura e abobrinha, arroz e feijão", 560],
  ["2 pastéis de Rap10 e salada", 500],
  ["Carne moída, purê de batata-doce e legumes", 560],
  ["Frango desfiado, purê de batata-doce e farofa de cuscuz", 540],
  ["Ovos mexidos, arroz, feijão e legumes", 520],
];

const LANCHE: Dish[] = [
  ["Pão francês com patê", 210],
  ["Tapioca com queijo", 200],
  ["2 ovos cozidos e 1 fruta", 210],
  ["3 bolinhas de queijo", 230],
  ["Aveia adormecida", 230],
  ["Pipoca de panela sem óleo e 1 fruta", 180],
  ["Cuscuz pequeno com ovo", 220],
  ["Vitamina de frutas com whey (mamão, morango, maçã e abacaxi)", 260],
  ["Vitamina de mamão, banana e whey", 270],
  ["Vitamina de mamão, maçã e whey com canela", 260],
  ["Vitamina de melancia com whey", 200],
  ["Whey com cacau e leite desnatado", 190],
];

const JANTAR = {
  pastel: ["2 pastéis de Rap10 na airfryer e salada", 480],
  tapioca: ["Tapioca de frango e queijo e legumes", 400],
  omelete: ["Omelete recheado de frango e queijo e 1 pão", 420],
  cuscuz: ["Cuscuz com frango desfiado e 1 ovo cozido", 450],
  paletaPure: ["Paleta suína desfiada, purê de batata-doce e legumes", 470],
  branco: ["Frango ao molho branco leve e legumes", 430],
  burger: ["Hambúrguer caseiro no brioche e batata-doce na airfryer", 520],
} as const satisfies Record<string, Dish>;

const FRUTA: Dish = ["1 fruta", 90];

const WEEKDAY_DINNERS: Dish[] = [JANTAR.pastel, JANTAR.tapioca, JANTAR.omelete, JANTAR.cuscuz, JANTAR.paletaPure, JANTAR.branco];
/** Hambúrguer só aos sábados e domingos. */
const SATURDAY_DINNERS: Dish[] = [JANTAR.burger, JANTAR.pastel, JANTAR.burger, JANTAR.cuscuz];
const SUNDAY_DINNERS: Dish[] = [JANTAR.paletaPure, JANTAR.burger, JANTAR.omelete, JANTAR.burger];

const at = <T>(list: T[], i: number): T => list[i % list.length]!;

function dinner(week: number, day: number): Dish {
  if (day === 5) return at(SATURDAY_DINNERS, week);
  if (day === 6) return at(SUNDAY_DINNERS, week);
  return at(WEEKDAY_DINNERS, week * 5 + day);
}

const MIN_DAY_KCAL = 1600;

/** Primeiro lanche (na rotação) que fecha o dia na faixa; se nenhum fechar, o mais calórico. */
function snack(week: number, day: number, base: number): Dish {
  const start = week * 7 + day;
  const rotated = LANCHE.map((_, i) => at(LANCHE, start + i));
  return rotated.find((dish) => base + dish[1] >= MIN_DAY_KCAL) ?? rotated.reduce((a, b) => (b[1] > a[1] ? b : a));
}

/** 4 semanas, de segunda a domingo. */
export const MONTH_PLAN: PlanItem[][][] = Array.from({ length: 4 }, (_, week) =>
  Array.from({ length: 7 }, (_, day) => {
    const breakfast = at(CAFE, week * 7 + day);
    const lunch = at(ALMOCO, week * 3 + day);
    const supper = dinner(week, day);
    const base = breakfast[1] + lunch[1] + supper[1] + FRUTA[1];
    const dishes: Dish[] = [breakfast, lunch, snack(week, day, base), supper, FRUTA];
    return dishes.map(([name, kcal], i) => ({ meal: MEALS[i]!, name, kcal }));
  }),
);
