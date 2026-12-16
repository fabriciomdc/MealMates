import { NativeSelect, Text, TextInput, UnstyledButton } from "@mantine/core";
import { ACTIVITIES, type Activity, AVATARS, type Profile, SEXES, type Sex } from "@mealmates/shared";
import { type FormEvent, useState } from "react";
import { api, useSave } from "../../api.ts";
import { Avatar } from "../avatar.tsx";
import { ErrorNote, FormActions } from "../ui.tsx";
import { num } from "./format.ts";

export const ACTIVITY_LABELS: Record<Activity, string> = {
  sedentario: "Sedentário",
  leve: "Leve (caminhada)",
  moderado: "Moderado (caminhada e natação)",
};
export const SEX_LABELS: Record<Sex, string> = { feminino: "Feminino", masculino: "Masculino" };

function useProfileForm(profile: Profile, onSaved: () => void, onClose?: () => void) {
  const { save, error, busy } = useSave();
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent, changes: Partial<Profile>) {
    event.preventDefault();
    setSaved(false);
    const { id: _id, email: _email, ...current } = profile;
    if (await save(() => api("/me", "PUT", { ...current, ...changes }))) {
      setSaved(true);
      onSaved();
      onClose?.();
    }
  }
  const footer = (
    <>
      <ErrorNote message={error} />
      <FormActions label="Salvar" busy={busy} onCancel={onClose} />
      <Text role="status" size="13px" c="var(--accent)" ta="center">
        {saved && "Salvo."}
      </Text>
    </>
  );
  return { submit, footer };
}

export function Details({
  profile,
  onSaved,
  onClose,
}: {
  profile: Profile;
  onSaved: () => void;
  onClose?: () => void;
}) {
  const form = useProfileForm(profile, onSaved, onClose);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age ?? ""));
  const [height, setHeight] = useState(String(profile.heightCm ?? ""));
  const [activity, setActivity] = useState(profile.activity ?? "");
  const [sex, setSex] = useState(profile.sex ?? "");
  const [avatar, setAvatar] = useState(profile.avatar);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) =>
        form.submit(e, {
          name,
          age: num(age),
          heightCm: num(height),
          activity: (activity || null) as Activity | null,
          sex: (sex || null) as Sex | null,
          avatar,
        })
      }
    >
      <div className="flex justify-center gap-4.5">
        {AVATARS.map((a, i) => (
          <UnstyledButton
            key={a}
            className={`rounded-full border-[3px] p-1 ${a === avatar ? "border-prim" : "border-transparent"}`}
            aria-pressed={a === avatar}
            aria-label={`Avatar ${i + 1}`}
            onClick={() => setAvatar(a)}
          >
            <Avatar id={a} size={76} />
          </UnstyledButton>
        ))}
      </div>
      <div className="flex flex-col gap-3 desk:grid desk:grid-cols-2">
        <TextInput
          label="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          withAsterisk={false}
          maxLength={120}
        />
        <TextInput label="E-mail" value={profile.email} readOnly />
        <TextInput
          label="Idade"
          type="number"
          inputMode="numeric"
          min="14"
          max="110"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />
        <TextInput
          label="Altura (cm)"
          type="number"
          inputMode="numeric"
          min="100"
          max="250"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
        />
        <NativeSelect
          label="Sexo (usado no cálculo do basal)"
          value={sex}
          onChange={(e) => setSex(e.target.value as Sex | "")}
          data={[{ value: "", label: "Não informado" }, ...SEXES.map((s) => ({ value: s, label: SEX_LABELS[s] }))]}
        />
        <NativeSelect
          label="Nível de atividade"
          value={activity}
          onChange={(e) => setActivity(e.target.value as Activity | "")}
          data={[
            { value: "", label: "Não informado" },
            ...ACTIVITIES.map((a) => ({ value: a, label: ACTIVITY_LABELS[a] })),
          ]}
        />
      </div>
      {form.footer}
    </form>
  );
}

export function Goals({ profile, onSaved, onClose }: { profile: Profile; onSaved: () => void; onClose?: () => void }) {
  const form = useProfileForm(profile, onSaved, onClose);
  const [goal, setGoal] = useState(String(profile.dailyGoal));
  const [target, setTarget] = useState(String(profile.targetKg ?? ""));

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => form.submit(e, { dailyGoal: Number(goal), targetKg: num(target) })}
    >
      <TextInput
        label="Meta diária (kcal)"
        type="number"
        inputMode="numeric"
        min="1200"
        max="6000"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        required
        withAsterisk={false}
      />
      <TextInput
        label="Peso desejado (kg)"
        type="number"
        inputMode="decimal"
        min="30"
        max="400"
        step="0.1"
        value={target}
        onChange={(e) => setTarget(e.target.value)}
      />
      {form.footer}
    </form>
  );
}
