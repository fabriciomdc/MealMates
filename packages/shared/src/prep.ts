export type PrepGuide = { saturday: string[]; sunday: string[] };

const KEEP = "Segunda a quarta na geladeira; quinta e sexta no freezer.";

export const PREP_GUIDE: PrepGuide[] = [
  {
    saturday: [
      "Cozinhar e desfiar o frango (strogonoff, purê e creme de abóbora).",
      "Refogar o patinho: metade para o almoço, metade para as panquecas.",
      "Cozinhar o feijão e fazer o creme de abóbora.",
      "Fazer o patê e o mousse de chocolate.",
    ],
    sunday: [
      "Montar panquecas e arroz de forno; fazer a base do strogonoff.",
      "Cozinhar arroz, purê de batata-doce e legumes.",
      "Preparar a aveia adormecida, cozinhar os ovos e picar o mamão.",
      KEEP,
    ],
  },
  {
    saturday: [
      "Cozinhar e desfiar a paleta suína.",
      "Cozinhar e desfiar o frango (molho branco, refogado, escondidinho e cuscuz).",
      "Cozinhar o feijão e fazer o molho branco.",
      "Moldar os nuggets de peixe e congelar.",
    ],
    sunday: [
      "Montar o escondidinho e assar o bolo de cuscuz.",
      "Cozinhar arroz, purê e legumes.",
      "Fazer a gelatina com frutas, as bolinhas de queijo e o patê.",
      KEEP,
    ],
  },
  {
    saturday: [
      "Moldar hambúrgueres, porpetinhas e nuggets e congelar.",
      "Fazer a carne de panela e o feijão.",
      "Cozinhar e desfiar o frango (torta, salada e macarrão).",
      "Fazer o patê.",
    ],
    sunday: [
      "Assar a torta de milho e preparar o molho do macarrão.",
      "Cozinhar arroz e purê; lavar as folhas e guardar secas.",
      "Fazer o mousse de morango.",
      KEEP,
    ],
  },
  {
    saturday: [
      "Fazer a fraldinha na pressão e cozinhar o feijão.",
      "Cozinhar e desfiar o frango (fricassê, burrioca, empadão, salpicão e sanduíche).",
      "Cortar a carne do strogonoff e empanar os steaks de frango para congelar.",
      "Refogar o patinho da lasanha.",
    ],
    sunday: [
      "Montar lasanha, fricassê e empadão; fazer os crepes da burrioca.",
      "Assar os hot pockets e os cookies; congelar a manga do sorvete.",
      "Cozinhar arroz e legumes.",
      KEEP,
    ],
  },
];
