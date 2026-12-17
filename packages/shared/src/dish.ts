const RELATED: readonly (readonly [inDish: RegExp, inRecipe: string])[] = [
  [/patê/i, "patê de"],
  [/pastéis de rap10/i, "pastel de rap10"],
  [/bolinhas de queijo/i, "bolinha de queijo"],
  [/paleta suína/i, "paleta suína desfiada ("],
  [/molho branco/i, "frango ao molho branco ("],
  [/farofa de cuscuz/i, "farofa de cuscuz ("],
  [/aveia adormecida/i, "aveia adormecida"],
];

export function recipesForDish<T extends { name: string }>(dish: string, recipes: T[]): T[] {
  const wanted = dish.toLowerCase();
  const exact = recipes.filter((r) => r.name.toLowerCase() === wanted);
  const related = recipes.filter(
    (r) =>
      !exact.includes(r) &&
      RELATED.some(([inDish, inRecipe]) => inDish.test(dish) && r.name.toLowerCase().startsWith(inRecipe)),
  );
  return [...exact, ...related];
}
