import type { PlanPosition } from "./today.ts";

export type PrepStorage = "geladeira" | "freezer" | "misto";
export type PrepStep = { title: string; minutes: number; keep: PrepStorage; how: string; usedIn: string };
export type PrepGuide = { saturday: PrepStep[]; sunday: PrepStep[] };

export const STORAGE_LABELS: Record<PrepStorage, string> = {
  geladeira: "Geladeira",
  freezer: "Freezer",
  misto: "Geladeira até quarta, freezer o resto",
};

const WEEKEND_FIRST_DAY = 5;

export function prepWeek(selected: number, today: PlanPosition): number {
  const upcoming = selected === today.week && today.day >= WEEKEND_FIRST_DAY;
  return upcoming ? (selected + 1) % PREP_GUIDE.length : selected;
}

export const PREP_GUIDE: PrepGuide[] = [
  {
    "saturday": [
      {
        "title": "Frango desfiado · 1,2 kg",
        "minutes": 50,
        "keep": "misto",
        "how": "Pressão com água, sal, alho e cebola por 20 min depois de chiar. Desfie ainda quente e separe em 3 potes.",
        "usedIn": "Strogonoff, purê de batata-doce e creme de abóbora"
      },
      {
        "title": "Patinho refogado · 600 g",
        "minutes": 25,
        "keep": "misto",
        "how": "Refogue com alho e cebola bem cozida, depois cenoura e abobrinha em metade. A outra metade, com tomate picado, fica para o Rap10.",
        "usedIn": "Almoço de terça e Rap10 recheado"
      },
      {
        "title": "Feijão · 250 g cru",
        "minutes": 40,
        "keep": "misto",
        "how": "Deixe de molho, cozinhe na pressão por 25 min e tempere. Divida em porções.",
        "usedIn": "Almoços de terça e quinta"
      },
      {
        "title": "Creme de abóbora · 600 g",
        "minutes": 30,
        "keep": "geladeira",
        "how": "Cozinhe a abóbora com meia cebola e sal e bata até ficar liso.",
        "usedIn": "Jantar de terça"
      },
      {
        "title": "Patê de frango · 200 g",
        "minutes": 10,
        "keep": "geladeira",
        "how": "Misture parte do frango desfiado com requeijão light, cheiro-verde e sal.",
        "usedIn": "Café de quarta"
      },
      {
        "title": "Mousse de morango",
        "minutes": 15,
        "keep": "geladeira",
        "how": "Iogurte, morango e whey com gelatina hidratada. Não bata demais e leve à geladeira em potinhos.",
        "usedIn": "Lanche de segunda"
      }
    ],
    "sunday": [
      {
        "title": "Rap10 recheado · 4 unidades",
        "minutes": 35,
        "keep": "misto",
        "how": "Recheie com o patinho e mussarela, feche e guarde embrulhado. Doure na hora.",
        "usedIn": "Jantar de segunda e sexta"
      },
      {
        "title": "Arroz · 600 g cru",
        "minutes": 25,
        "keep": "misto",
        "how": "Cozinhe tudo de uma vez e separe o que vai para o arroz de forno.",
        "usedIn": "Almoços e jantares"
      },
      {
        "title": "Purê de batata-doce e legumes",
        "minutes": 35,
        "keep": "geladeira",
        "how": "Cozinhe a batata-doce e amasse. No vapor, faça os legumes deixando firmes.",
        "usedIn": "Almoço de quarta e acompanhamentos"
      },
      {
        "title": "Arroz de forno e base do strogonoff",
        "minutes": 30,
        "keep": "misto",
        "how": "Monte o refratário sem gratinar. Refogue o frango com tomate e congele sem o creme.",
        "usedIn": "Jantar de quarta e almoço de sexta"
      },
      {
        "title": "Aveia adormecida, ovos e frutas",
        "minutes": 25,
        "keep": "geladeira",
        "how": "Monte a aveia de segunda, cozinhe os ovos com casca e deixe a salada de frutas pronta.",
        "usedIn": "Cafés, lanches e sobremesa"
      },
      {
        "title": "Uvas para o sorvete",
        "minutes": 5,
        "keep": "freezer",
        "how": "Lave, seque e congele.",
        "usedIn": "Sobremesa de quarta"
      }
    ]
  },
  {
    "saturday": [
      {
        "title": "Paleta suína desfiada · 700 g",
        "minutes": 70,
        "keep": "misto",
        "how": "Pressão com alho, cebola e pouca água por 45 min. Desfie e reaproveite o caldo.",
        "usedIn": "Almoço de segunda e sexta"
      },
      {
        "title": "Frango desfiado · 1,2 kg",
        "minutes": 50,
        "keep": "misto",
        "how": "Pressão por 20 min, desfie e separe em 4 potes.",
        "usedIn": "Molho branco, refogado, escondidinho e cuscuz"
      },
      {
        "title": "Feijão · 250 g cru",
        "minutes": 40,
        "keep": "misto",
        "how": "Cozinhe na pressão e divida em porções.",
        "usedIn": "Almoços com feijão"
      },
      {
        "title": "Molho branco leve",
        "minutes": 15,
        "keep": "geladeira",
        "how": "Leite desnatado com amido ou aveia, noz-moscada e sal, até engrossar.",
        "usedIn": "Almoço de terça"
      },
      {
        "title": "Nuggets de peixe · 8 unidades",
        "minutes": 30,
        "keep": "freezer",
        "how": "Processe o peixe com batata cozida e temperos, modele e congele separados.",
        "usedIn": "Almoço de quinta"
      },
      {
        "title": "Patê para o pão",
        "minutes": 10,
        "keep": "geladeira",
        "how": "Frango desfiado com requeijão light e cheiro-verde.",
        "usedIn": "Lanche de quarta"
      }
    ],
    "sunday": [
      {
        "title": "Escondidinho",
        "minutes": 35,
        "keep": "misto",
        "how": "Purê de abóbora e batata por baixo e por cima do frango. Gratine só no dia.",
        "usedIn": "Jantar de segunda e sexta"
      },
      {
        "title": "Frango refogado com legumes",
        "minutes": 20,
        "keep": "geladeira",
        "how": "Refogue com cenoura, pimentão e milho, sem azeite.",
        "usedIn": "Almoço de quarta"
      },
      {
        "title": "Arroz, purê e legumes",
        "minutes": 45,
        "keep": "misto",
        "how": "Faça tudo junto e porcione em marmitas.",
        "usedIn": "Almoços e jantares"
      },
      {
        "title": "Bolo de cuscuz",
        "minutes": 30,
        "keep": "freezer",
        "how": "Flocão hidratado, ovos, iogurte e fermento. Asse e corte em fatias.",
        "usedIn": "Café de quinta"
      },
      {
        "title": "Gelatina com frutas",
        "minutes": 15,
        "keep": "geladeira",
        "how": "Gelatina zero com frutas picadas e leite condensado fake.",
        "usedIn": "Lanche de segunda"
      },
      {
        "title": "Bolinhas de queijo",
        "minutes": 30,
        "keep": "freezer",
        "how": "Modele e congele cruas; asse na airfryer no dia.",
        "usedIn": "Lanche de terça"
      }
    ]
  },
  {
    "saturday": [
      {
        "title": "Hambúrgueres · 7 de 100 g",
        "minutes": 20,
        "keep": "freezer",
        "how": "Carne moída, cebola, sal e pimenta. Modele e congele com papel entre eles.",
        "usedIn": "Almoço de segunda e sexta"
      },
      {
        "title": "Porpetinhas de frango · 14",
        "minutes": 40,
        "keep": "freezer",
        "how": "Processe peito e sobrecoxa, recheie com queijo, empane e congele.",
        "usedIn": "Almoço de terça"
      },
      {
        "title": "Nuggets de frango · 9",
        "minutes": 30,
        "keep": "freezer",
        "how": "Processe o frango, recheie com queijo, empane no parmesão e congele.",
        "usedIn": "Lanche de segunda"
      },
      {
        "title": "Carne de panela · 600 g",
        "minutes": 60,
        "keep": "freezer",
        "how": "Sele a carne, junte legumes e água e deixe 40 min na pressão.",
        "usedIn": "Almoço de quinta"
      },
      {
        "title": "Feijão · 250 g cru",
        "minutes": 40,
        "keep": "misto",
        "how": "Cozinhe na pressão e divida em porções.",
        "usedIn": "Almoços com feijão"
      },
      {
        "title": "Frango desfiado · 700 g",
        "minutes": 45,
        "keep": "misto",
        "how": "Pressão por 20 min e desfie.",
        "usedIn": "Torta, salada e macarrão"
      }
    ],
    "sunday": [
      {
        "title": "Torta de milho com frango",
        "minutes": 45,
        "keep": "misto",
        "how": "Bata a massa, recheie e asse a 180 °C por 35 min. Corte em pedaços.",
        "usedIn": "Jantar de segunda e sexta"
      },
      {
        "title": "Molho do macarrão",
        "minutes": 15,
        "keep": "geladeira",
        "how": "Creme de ricota, leite, cheddar e temperos. Cozinhe o macarrão no dia.",
        "usedIn": "Almoço de quarta"
      },
      {
        "title": "Arroz e purê de batata-doce",
        "minutes": 40,
        "keep": "misto",
        "how": "Cozinhe e porcione.",
        "usedIn": "Almoços"
      },
      {
        "title": "Folhas lavadas",
        "minutes": 20,
        "keep": "geladeira",
        "how": "Lave, seque bem e guarde em pote com papel-toalha.",
        "usedIn": "Saladas da semana"
      },
      {
        "title": "Mousse de morango",
        "minutes": 15,
        "keep": "geladeira",
        "how": "Iogurte, morango e gelatina. Não bata demais depois da gelatina.",
        "usedIn": "Lanche de quinta"
      },
      {
        "title": "Patê para a crepioca",
        "minutes": 10,
        "keep": "geladeira",
        "how": "Frango desfiado com requeijão light.",
        "usedIn": "Café de segunda e sexta"
      }
    ]
  },
  {
    "saturday": [
      {
        "title": "Fraldinha na pressão · 700 g",
        "minutes": 60,
        "keep": "misto",
        "how": "Temperos, mostarda, mel e shoyu; cozinhe até desmanchar.",
        "usedIn": "Almoço de segunda e sexta"
      },
      {
        "title": "Frango desfiado · 1,5 kg",
        "minutes": 55,
        "keep": "misto",
        "how": "Pressão por 20 min, desfie e separe em 5 potes.",
        "usedIn": "Fricassê, burrioca, empadão, salpicão e sanduíche"
      },
      {
        "title": "Steaks de frango · 6",
        "minutes": 30,
        "keep": "freezer",
        "how": "Triture o frango, modele, empane no flocão e congele.",
        "usedIn": "Almoço de quarta"
      },
      {
        "title": "Carne do strogonoff · 400 g",
        "minutes": 25,
        "keep": "freezer",
        "how": "Corte em tiras, sele e congele com o molho de tomate, sem o creme.",
        "usedIn": "Almoço de quinta"
      },
      {
        "title": "Patinho da lasanha · 450 g",
        "minutes": 20,
        "keep": "geladeira",
        "how": "Refogue com passata e temperos.",
        "usedIn": "Jantar de segunda e sexta"
      },
      {
        "title": "Feijão · 250 g cru",
        "minutes": 40,
        "keep": "misto",
        "how": "Cozinhe na pressão e divida em porções.",
        "usedIn": "Almoços com feijão"
      }
    ],
    "sunday": [
      {
        "title": "Lasanha",
        "minutes": 30,
        "keep": "misto",
        "how": "Monte camadas de tortilha, carne, queijo e lombinho. Gratine no dia.",
        "usedIn": "Jantar de segunda e sexta"
      },
      {
        "title": "Fricassê e empadão",
        "minutes": 50,
        "keep": "misto",
        "how": "Monte os dois; o que for para o fim da semana vai cru para o freezer.",
        "usedIn": "Almoço de terça e jantar de quarta"
      },
      {
        "title": "Crepes da burrioca · 6",
        "minutes": 20,
        "keep": "geladeira",
        "how": "Ovos, tapioca e água, 80 g por crepe.",
        "usedIn": "Jantar de terça"
      },
      {
        "title": "Hot pockets de atum e cookies",
        "minutes": 45,
        "keep": "misto",
        "how": "Congele os hot pockets antes de assar; asse os cookies e guarde em pote.",
        "usedIn": "Lanches de segunda e quarta"
      },
      {
        "title": "Manga para o sorvete",
        "minutes": 10,
        "keep": "freezer",
        "how": "Corte em cubos e congele.",
        "usedIn": "Lanche de terça"
      },
      {
        "title": "Arroz e legumes",
        "minutes": 35,
        "keep": "misto",
        "how": "Cozinhe e porcione.",
        "usedIn": "Almoços"
      }
    ]
  }
];
