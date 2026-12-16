import { TextInput } from "@mantine/core";
import { toDateKey, type Weight } from "@mealmates/shared";
import { type FormEvent, useState } from "react";
import { api, type useApi, useSave } from "../../api.ts";
import { ErrorNote, FormActions, Rows } from "../ui.tsx";
import { br, show } from "./format.ts";

type WeightFormProps = { weights: ReturnType<typeof useApi<Weight[]>>; onClose?: () => void; onSaved?: () => void };

export function WeightForm({ weights, onClose, onSaved }: WeightFormProps) {
  const today = toDateKey(new Date());
  const { save, error, busy } = useSave();
  const [kg, setKg] = useState("");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (await save(() => api("/weights", "POST", { date: today, kg: Number(kg) }))) {
      setKg("");
      weights.reload();
      onSaved?.();
      onClose?.();
    }
  }

  return (
    <form className="flex flex-col gap-2.5" onSubmit={add}>
      <TextInput
        label="Peso de hoje (kg)"
        type="number"
        inputMode="decimal"
        step="0.1"
        min="30"
        max="400"
        value={kg}
        onChange={(e) => setKg(e.target.value)}
        required
        withAsterisk={false}
      />
      <ErrorNote message={error || weights.error} />
      <FormActions label={onClose ? "Registrar" : "Registrar peso"} busy={busy} onCancel={onClose} />
      {!onClose && weights.data && weights.data.length > 0 && (
        <div className="max-h-52 overflow-y-auto">
          <Rows rows={weights.data.map((w) => [br(w.date), show(w.kg, "kg")])} />
        </div>
      )}
    </form>
  );
}
