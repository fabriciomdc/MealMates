UPDATE recipes SET
  ingredients = '[{"name": "150 g de iogurte de morango zero", "kcal": 40}, {"name": "30 g de aveia", "kcal": 115}, {"name": "15 g de whey", "kcal": 60}, {"name": "5 a 6 pedaços de maçã", "kcal": 30}, {"name": "12 pedaços de banana", "kcal": 90}, {"name": "1 colher de geleia de morango natural", "kcal": 25}]'::jsonb,
  kcal_per_serving = 360,
  preparation = 'Misture o iogurte, a aveia e o whey, cubra com as frutas e a geleia e leve à geladeira de um dia para o outro.'
WHERE name = 'Aveia adormecida' AND ingredients = '[]'::jsonb;
