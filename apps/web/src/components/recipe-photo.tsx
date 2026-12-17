import { Button, FileButton } from "@mantine/core";
import type { Recipe } from "@mealmates/shared";
import { api, notifyDataChanged, useApi, useSave } from "../api.ts";
import { ErrorNote } from "./ui.tsx";

const MAX_SIDE = 900;
const QUALITY = 0.75;

export const photoUrl = (recipe?: Recipe) =>
  recipe?.photoVersion ? `/api/recipes/${recipe.id}/photo?v=${recipe.photoVersion}` : undefined;

export function useDishPhotos() {
  const recipes = useApi<Recipe[]>("/recipes");
  return (dish: string) => photoUrl(recipes.data?.find((r) => r.name.toLowerCase() === dish.toLowerCase()));
}

async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", QUALITY);
}

export function PhotoPicker({ recipe }: { recipe: Recipe }) {
  const { save, error, busy } = useSave();
  const path = `/recipes/${recipe.id}/photo`;

  async function change(action: () => Promise<unknown>) {
    if (await save(action)) notifyDataChanged();
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <ErrorNote message={error} />
      <div className="flex flex-wrap justify-center gap-2">
        <FileButton
          accept="image/*"
          onChange={(file) => file && void change(async () => api(path, "PUT", { data: await shrink(file) }))}
        >
          {(props) => (
            <Button {...props} variant="default" loading={busy}>
              {recipe.photoVersion ? "Trocar foto" : "Adicionar foto"}
            </Button>
          )}
        </FileButton>
        {recipe.photoVersion && (
          <Button variant="transparent" c="var(--accent)" disabled={busy} onClick={() => change(() => api(path, "DELETE"))}>
            Remover foto
          </Button>
        )}
      </div>
    </div>
  );
}
