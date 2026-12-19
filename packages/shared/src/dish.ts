const RELATED: readonly (readonly [inDish: RegExp, inRecipe: string])[] = [
  [/patê/i, "patê de"],
  [/pastéis de rap10/i, "pastel de rap10"],
  [/bolinhas de queijo/i, "bolinha de queijo"],
  [/paleta suína/i, "paleta suína desfiada ("],
  [/molho branco/i, "frango ao molho branco ("],
  [/farofa de cuscuz/i, "farofa de cuscuz ("],
  [/aveia adormecida/i, "aveia adormecida"],
  [/frango desfiado refogado/i, "frango desfiado refogado"],
  [/^hambúrguer caseiro,/i, "hambúrguer caseiro para congelar"],
  [/^carne de panela/i, "carne de panela"],
  [/nuggets de frango/i, "nuggets de frango"],
  [/burriocas de frango/i, "burrioca de frango"],
  [/rap10 recheado com carne/i, "panqueca de carne moída"],
];

const SIDE_SEPARATORS = [",", " e ", " + "];

export function recipesForDish<T extends { name: string }>(dish: string, recipes: T[]): T[] {
  const wanted = dish.toLowerCase();
  const exact = recipes.filter((r) => r.name.toLowerCase() === wanted);
  const main = exact.length
    ? exact
    : recipes.filter((r) => SIDE_SEPARATORS.some((separator) => wanted.startsWith(r.name.toLowerCase() + separator)));
  const related = recipes.filter(
    (r) =>
      !main.includes(r) &&
      RELATED.some(([inDish, inRecipe]) => inDish.test(dish) && r.name.toLowerCase().startsWith(inRecipe)),
  );
  return [...main, ...related];
}
