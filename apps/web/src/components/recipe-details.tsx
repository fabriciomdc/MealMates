import { Button, Text, Title } from "@mantine/core";
import type { Recipe } from "@mealmates/shared";
import { type ReactNode, useState } from "react";
import { api, useSave } from "../api.ts";
import { RecipeArt } from "./recipe-art.tsx";
import { PhotoPicker, photoUrl } from "./recipe-photo.tsx";
import { ErrorNote, Rows } from "./ui.tsx";

export const recipeSummary = (recipe: Recipe) =>
  [
    `${recipe.kcalPerServing} kcal`,
    `rende ${recipe.servings}`,
    ...(recipe.prepMinutes ? [`${recipe.prepMinutes} min`] : []),
  ].join(" · ");

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <Title order={3} fz={15}>
        {title}
      </Title>
      {children}
    </section>
  );
}

export function RecipeInfo({ recipe }: { recipe: Recipe }) {
  return (
    <>
      <Block title="Ingredientes">
        {recipe.ingredients.length > 0 ? (
          <Rows rows={recipe.ingredients.map((i) => [i.name, `${i.kcal} kcal`])} />
        ) : (
          <Text size="sm" c="dimmed">
            Sem ingredientes cadastrados.
          </Text>
        )}
      </Block>
      <Block title="Modo de preparo">
        <Text size="sm" c={recipe.preparation ? undefined : "dimmed"} className="whitespace-pre-line">
          {recipe.preparation || "Ainda não informado."}
        </Text>
      </Block>
      {recipe.notes && (
        <Block title="Dicas e observações">
          <Text size="sm" className="whitespace-pre-line">
            {recipe.notes}
          </Text>
        </Block>
      )}
    </>
  );
}

type RecipeDetailsProps = { recipe: Recipe; onEdit: () => void; onRemoved: () => void };

export function RecipeDetails({ recipe, onEdit, onRemoved }: RecipeDetailsProps) {
  const { save, error, busy } = useSave();
  const [confirming, setConfirming] = useState(false);

  async function remove() {
    if (!confirming) return setConfirming(true);
    if (await save(() => api(`/recipes/${recipe.id}`, "DELETE"))) onRemoved();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center">
        <RecipeArt name={recipe.name} size={220} photo={photoUrl(recipe)} />
      </div>
      <PhotoPicker recipe={recipe} />
      <RecipeInfo recipe={recipe} />
      <ErrorNote message={error} />
      <Button className="flex-none" onClick={onEdit}>
        Editar receita
      </Button>
      <Button
        variant="transparent"
        className="flex-none"
        c="var(--accent)"
        td="underline"
        disabled={busy}
        onClick={remove}
      >
        {confirming ? "Toque de novo para excluir" : "Excluir receita"}
      </Button>
    </div>
  );
}
