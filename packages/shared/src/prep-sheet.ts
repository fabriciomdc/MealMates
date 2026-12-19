export type PrepSheet = {
  need: { group: string; items: string }[];
  freeze: string[];
  ready: string[];
  cut: string[];
  fresh: string[];
};

export const PREP_SHEETS: PrepSheet[] = [
  {
    "need": [
      {
        "group": "Carnes e ovos",
        "items": "1,5 kg de peito de frango, 600 g de patinho, 18 ovos"
      },
      {
        "group": "Secos e massas",
        "items": "600 g de arroz, 250 g de feijão, 150 g de flocão, 160 g de aveia, goma, 8 Rap10, 2 pães franceses"
      },
      {
        "group": "Laticínios",
        "items": "600 g de iogurte de morango zero, 400 g de iogurte desnatado, 400 ml de leite, 200 g de mussarela, requeijão light, creme de leite light, whey, leite em pó"
      },
      {
        "group": "Legumes e folhas",
        "items": "cenoura, abobrinha, tomate, pimentão, cebola, alho, brócolis, milho, 400 g de batata-doce, 600 g de abóbora, folhas, cheiro-verde"
      },
      {
        "group": "Frutas",
        "items": "mamão, banana, maçã, morango, melancia, uva, melão, manga, limão"
      },
      {
        "group": "Temperos e extras",
        "items": "extrato de tomate, shoyu, geleia, adoçante, gelatina incolor, chia, azeitona"
      }
    ],
    "freeze": [
      "Frango desfiado e patinho refogado",
      "Base do strogonoff, sem o creme de leite",
      "Creme de abóbora, feijão e arroz",
      "Rap10 recheado",
      "Uvas, melancia em cubos e pão francês"
    ],
    "ready": [
      "Até quarta: arroz, feijão, carnes, purê, creme de abóbora e arroz de forno montado",
      "Patê: até 3 dias",
      "Salada de frutas e ovos cozidos com casca: até 5 dias",
      "Mousse: o de segunda no domingo, o de sexta na quinta",
      "Aveia adormecida (iogurte, aveia e whey): até 3 dias"
    ],
    "cut": [
      "Cebola, alho, pimentão e cenoura",
      "Abobrinha e brócolis, bem secos em pote",
      "Batata-doce coberta com água, por 1 dia, e abóbora",
      "Folhas lavadas e secas, mamão e melão"
    ],
    "fresh": [
      "Cuscuz, tapioca, ovos mexidos e frango grelhado",
      "Pastel de Rap10: montar e assar",
      "Creme de leite do strogonoff e queijo gratinado",
      "Vitaminas e sorvete",
      "Banana e maçã da aveia e do café"
    ]
  },
  {
    "need": [
      {
        "group": "Carnes e ovos",
        "items": "700 g de paleta suína, 1,2 kg de peito de frango, 400 g de peixe branco, 2 latas de atum, 18 ovos"
      },
      {
        "group": "Secos e massas",
        "items": "600 g de arroz, 250 g de feijão, flocão, goma, 1 kg de batata inglesa, pães franceses, gelatina zero"
      },
      {
        "group": "Laticínios",
        "items": "leite desnatado, leite condensado fake (leite em pó), requeijão light, creme de ricota, queijo, iogurte, whey"
      },
      {
        "group": "Legumes e folhas",
        "items": "cebola, alho, cenoura, pimentão, milho, tomate, pepino, repolho roxo, 600 g de batata-doce, 400 g de abóbora, folhas, cheiro-verde"
      },
      {
        "group": "Frutas",
        "items": "mamão, banana, uva, maçã, melão, manga, limão"
      },
      {
        "group": "Temperos e extras",
        "items": "noz-moscada, amido ou aveia para o molho, azeitona, parmesão"
      }
    ],
    "freeze": [
      "Paleta e frango desfiados",
      "Feijão e arroz",
      "Nuggets de peixe crus",
      "Bolinhas de queijo cruas",
      "Bolo de cuscuz em fatias",
      "Escondidinho montado (o de sexta), uvas e pão"
    ],
    "ready": [
      "Até quarta: arroz, feijão, carnes, purê e escondidinho de segunda",
      "Molho branco e patê: até 3 dias",
      "Frango refogado com legumes: até quarta",
      "Gelatina com frutas: a de sexta faça na quinta",
      "Ovos cozidos e salada de frutas: até 5 dias"
    ],
    "cut": [
      "Cebola, alho, cenoura e pimentão",
      "Repolho e folhas lavadas e secas",
      "Mamão e frutas da salada",
      "Abóbora e batata-doce"
    ],
    "fresh": [
      "Tapioca, cuscuz, omelete e ovos",
      "Assar nuggets e bolinhas",
      "Salada de atum: temperar na hora",
      "Gratinar o escondidinho",
      "Vitamina e sorvete",
      "Banana e maçã"
    ]
  },
  {
    "need": [
      {
        "group": "Carnes e ovos",
        "items": "700 g de carne moída para hambúrguer, 400 g de sobrecoxa, 1,5 kg de peito de frango, 600 g de carne de panela, 200 g de acém, 24 ovos"
      },
      {
        "group": "Secos e massas",
        "items": "arroz, 250 g de feijão, 200 g de flocão, goma, macarrão, aveia, milho de pipoca, pão de hambúrguer, baguete, parmesão para empanar"
      },
      {
        "group": "Laticínios",
        "items": "mussarela, queijo coalho, cheddar, creme de ricota, requeijão light, leite, iogurte, whey"
      },
      {
        "group": "Legumes e folhas",
        "items": "cebola, alho, cenoura, tomate, pepino, milho, batata inglesa, 600 g de batata-doce, folhas, cheiro-verde"
      },
      {
        "group": "Frutas",
        "items": "morango, maçã, uva, mamão, melão, manga, limão"
      },
      {
        "group": "Temperos e extras",
        "items": "polpa de açaí, granola, gelatina sem sabor, mostarda, cacau, passata"
      }
    ],
    "freeze": [
      "Hambúrgueres, porpetinhas e nuggets crus",
      "Carne de panela, feijão e arroz",
      "Frango desfiado",
      "Torta de milho em pedaços (a de sexta)",
      "Morango, polpa de açaí e uvas"
    ],
    "ready": [
      "Até quarta: arroz, feijão, purê, frango e torta de segunda",
      "Molho do macarrão, patê e molhos da salada: até 3 dias",
      "Folhas com papel-toalha: até 5 dias",
      "Mousse de morango: faça na quarta"
    ],
    "cut": [
      "Cebola, alho, cenoura e cheiro-verde",
      "Folhas lavadas e secas",
      "Batata para o smash só na hora ou coberta com água",
      "Queijos em fatias"
    ],
    "fresh": [
      "Assar hambúrguer, porpetinha e nuggets",
      "Cozinhar o macarrão",
      "Crepioca, omelete, pãozinho de cuscuz e açaí",
      "Burger smash e sanduíche de steak",
      "Pipoca e whey com cacau",
      "Tomate e pepino da salada"
    ]
  },
  {
    "need": [
      {
        "group": "Carnes e ovos",
        "items": "700 g de fraldinha, 1,5 kg de peito de frango, 600 g de frango para steak, 400 g de carne para strogonoff, 450 g de patinho, 120 g de lombinho, 2 latas de atum, 18 ovos"
      },
      {
        "group": "Secos e massas",
        "items": "arroz, 250 g de feijão, tapioca, flocão de milho, massa de pastel, tortilha ou Rap10, pão integral, aveia"
      },
      {
        "group": "Laticínios",
        "items": "mussarela, queijo minas, creme de ricota, requeijão light, cream cheese light, iogurte, leite, whey"
      },
      {
        "group": "Legumes e folhas",
        "items": "cebola, alho, cenoura, milho, ervilha, tomate, batata inglesa, folhas, cheiro-verde"
      },
      {
        "group": "Frutas",
        "items": "mamão, maçã, manga, uva, melão, limão"
      },
      {
        "group": "Temperos e extras",
        "items": "mostarda, mel, shoyu, passata, pasta de amendoim, chocolate para o cookie, azeitona, chia"
      }
    ],
    "freeze": [
      "Fraldinha, frango desfiado e feijão",
      "Steaks de frango crus",
      "Strogonoff de carne sem o creme",
      "Lasanha, fricassê e empadão do fim da semana",
      "Hot pockets crus, manga em cubos, uvas e pão"
    ],
    "ready": [
      "Até quarta: arroz, feijão, carnes e pratos montados de segunda e terça",
      "Recheio do sanduíche e maionese do salpicão: até 3 dias",
      "Crepes da burrioca: até 4 dias",
      "Cookies em pote fechado e ovos cozidos: até 5 dias"
    ],
    "cut": [
      "Cebola, alho e cenoura ralada",
      "Folhas lavadas e secas",
      "Mamão e frutas da salada"
    ],
    "fresh": [
      "Tapioca e ovos",
      "Montar a burrioca e o sanduíche",
      "Gratinar lasanha, fricassê e empadão",
      "Creme de leite do strogonoff",
      "Assar hot pocket e steak",
      "Vitaminas e sorvete",
      "Maçã"
    ]
  }
];
