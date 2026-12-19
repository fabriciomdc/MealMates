import { Button, Text, Title } from "@mantine/core";
import { MEAL_LABELS, PORTIONS, type PlanItem, type Recipe, recipesForDish } from "@mealmates/shared";
import { useApi } from "../api.ts";
import { RecipeArt } from "./recipe-art.tsx";
import { PhotoPicker, photoUrl } from "./recipe-photo.tsx";
import { RecipeInfo, recipeSummary } from "./recipe-details.tsx";
import { ErrorNote, FormModal, Loading } from "./ui.tsx";

export function DishSheet({ item, onSwap, onClose }: { item: PlanItem; onSwap?: () => void; onClose: () => void }) {
  const recipes = useApi<Recipe[]>("/recipes");
  const found = recipes.data && recipesForDish(item.name, recipes.data);

  return (
    <FormModal title={item.name} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-2">
          <RecipeArt
            name={item.name}
            size={180}
            photo={photoUrl(found?.find((r) => r.name === item.name))}
          />
          <Text size="13px" c="dimmed">
            {MEAL_LABELS[item.meal]} · {item.kcal} kcal
          </Text>
          {PORTIONS[item.name] && (
            <Text size="sm" fw={700} ta="center">
              Porção por pessoa: {PORTIONS[item.name]}
            </Text>
          )}
        </div>
        <ErrorNote message={recipes.error} onRetry={recipes.reload} />
        {!found && !recipes.error && <Loading />}
        {found?.length === 0 && (
          <Text size="sm" c="dimmed">
            Ainda não há receita para este prato.
          </Text>
        )}
        {found?.map((recipe) => (
          <section key={recipe.id} className="flex flex-col gap-3 border-t border-line pt-3">
            {recipe.name !== item.name && (
              <div>
                <Title order={2} fz={16}>
                  {recipe.name}
                </Title>
                <Text size="13px" c="dimmed">
                  {recipeSummary(recipe)}
                </Text>
              </div>
            )}
            <PhotoPicker recipe={recipe} />
            <RecipeInfo recipe={recipe} />
          </section>
        ))}
        {onSwap && (
          <Button variant="default" className="flex-none" onClick={onSwap}>
            Trocar prato
          </Button>
        )}
      </div>
    </FormModal>
  );
}
