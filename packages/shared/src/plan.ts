export const MEALS = ["cafe", "almoco", "lanche", "jantar", "sobremesa"] as const;
export type Meal = (typeof MEALS)[number];
export const MEAL_LABELS: Record<Meal, string> = {
  cafe: "Café da manhã",
  almoco: "Almoço",
  lanche: "Lanche",
  jantar: "Jantar",
  sobremesa: "Sobremesa",
};

export type PlanItem = { meal: Meal; name: string; kcal: number };

type Dish = readonly [name: string, kcal: number];

type WeekMenu = { cafe: Dish[]; almoco: Dish[]; lanche: Dish[]; jantar: Dish[] };

const MENUS: WeekMenu[] = [
  {
    cafe: [
      ["Aveia adormecida + 1 ovo cozido", 305],
      ["Cuscuz com 2 ovos e fruta", 380],
      ["Pão francês com patê e fruta", 330],
      ["Vitamina de mamão, aveia e chia + 1 ovo cozido", 340],
    ],
    almoco: [
      ["Strogonoff de frango, arroz e legumes", 540],
      ["Patinho moído com cenoura e abobrinha, arroz e feijão", 560],
      ["Frango desfiado, purê de batata-doce e farofa de cuscuz", 540],
      ["Ovos mexidos, arroz, feijão e legumes", 520],
    ],
    lanche: [
      ["Mousse de chocolate de iogurte e 1 fruta", 220],
      ["2 ovos cozidos e 1 fruta", 210],
      ["Tapioca com queijo", 200],
      ["Vitamina de melancia com whey", 200],
    ],
    jantar: [
      ["Panqueca de carne moída, arroz e salada", 470],
      ["Frango com creme de abóbora, arroz e salada", 420],
      ["Arroz de forno cremoso, frango grelhado e salada", 460],
      ["2 pastéis de Rap10 na airfryer e salada", 480],
    ],
  },
  {
    cafe: [
      ["Tapioca de frango e queijo e fruta", 370],
      ["Vitamina de mamão, banana e whey + 1 ovo cozido", 350],
      ["Pão francês com ovo e queijo e fruta", 350],
      ["Bolo de cuscuz e 1 fruta", 360],
    ],
    almoco: [
      ["Paleta suína desfiada, arroz, feijão e legumes", 580],
      ["Frango ao molho branco leve, arroz e legumes", 550],
      ["Frango desfiado refogado, arroz, feijão e legumes", 520],
      ["Nugget de peixe, purê de batata-doce e salada", 500],
    ],
    lanche: [
      ["Gelatina com frutas e leite condensado fake + 1 ovo cozido", 190],
      ["3 bolinhas de queijo", 230],
      ["Pão francês com patê", 210],
      ["Cuscuz pequeno com ovo", 220],
    ],
    jantar: [
      ["Escondidinho de frango com abóbora e batata e salada", 400],
      ["Omelete recheado de frango e queijo e 1 pão", 420],
      ["Salada de jantar sem fogão", 460],
      ["Cuscuz com frango desfiado e 1 ovo cozido", 450],
    ],
  },
  {
    cafe: [
      ["Crepioca com patê e fruta", 400],
      ["Omelete com queijo e fruta", 340],
      ["Pãozinho de cuscuz e 1 fruta", 420],
      ["Açaí fit", 400],
    ],
    almoco: [
      ["Hambúrguer caseiro, arroz, feijão e salada", 560],
      ["Porpetinha de frango com queijo, purê de batata-doce e legumes", 560],
      ["Macarrão com queijo proteico e salada", 450],
      ["Carne de panela, arroz, feijão e legumes", 560],
    ],
    lanche: [
      ["2 nuggets de frango", 230],
      ["Pipoca de panela sem óleo e 1 fruta", 180],
      ["Whey com cacau e leite desnatado", 190],
      ["Mousse de morango com whey", 200],
    ],
    jantar: [
      ["Torta cremosa de milho com frango, sem glúten, e salada", 380],
      ["Burger smash com batata", 460],
      ["Salada completa com frango", 420],
      ["Subway caseiro de steak churrasco", 590],
    ],
  },
  {
    cafe: [
      ["Tapioca express com ovos", 390],
      ["Vitamina de mamão, aveia, chia e whey", 330],
      ["Sanduíche de frango com requeijão e 1 fruta", 400],
      ["Café da manhã com ovos, pão e iogurte", 470],
    ],
    almoco: [
      ["Fraldinha na panela de pressão, arroz, feijão e salada", 580],
      ["Fricassê de frango, arroz e salada", 550],
      ["Steak de frango empanado, arroz, feijão e salada", 540],
      ["Strogonoff de carne, arroz e legumes", 560],
    ],
    lanche: [
      ["Hot pocket de atum com legumes", 290],
      ["Sorvete de manga com whey", 200],
      ["Cookie de aveia com pasta de amendoim", 290],
      ["Vitamina de mamão, maçã e whey com canela", 260],
    ],
    jantar: [
      ["Lasanha reduzida em carboidrato e salada", 420],
      ["2 burriocas de frango e salada", 520],
      ["Empadão de frango com massa de flocão e salada", 420],
      ["Salpicão fit com maionese de gema e 2 fatias de pão", 390],
    ],
  },
];

const SATURDAY_DINNER: Dish = ["Hambúrguer caseiro no brioche e batata-doce na airfryer", 520];

const DESSERTS: Dish[] = [
  ["1 fruta", 90],
  ["Salada de frutas para a semana", 65],
  ["Sorvete de uva", 235],
];

const ROTATION = [0, 1, 2, 3, 0, 1, 2];
const DINNER_ROTATION = [0, 1, 2, 3, 0, 1, 3];
const SATURDAY = 5;

const at = <T>(list: T[], i: number): T => list[i % list.length]!;

export const MONTH_PLAN: PlanItem[][][] = MENUS.map((menu) =>
  ROTATION.map((option, day) => {
    const dishes: Dish[] = [
      at(menu.cafe, option),
      at(menu.almoco, option),
      at(menu.lanche, option),
      day === SATURDAY ? SATURDAY_DINNER : at(menu.jantar, DINNER_ROTATION[day]!),
      at(DESSERTS, day),
    ];
    return dishes.map(([name, kcal], i) => ({ meal: MEALS[i]!, name, kcal }));
  }),
);
