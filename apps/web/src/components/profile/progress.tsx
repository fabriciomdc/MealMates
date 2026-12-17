import { Paper, Text, Title } from "@mantine/core";
import { type Profile, type Weight, weightProgress } from "@mealmates/shared";
import { br, show } from "./format.ts";

const signed = (kg: number) => `${kg > 0 ? "+" : ""}${kg.toLocaleString("pt-BR")} kg`;

function BigNumber({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div>
      <Text size="13px" c="dimmed">
        {label}
      </Text>
      <p className="font-display text-[40px] font-bold leading-tight text-accent">
        {value} <span className="text-base font-semibold text-muted">{unit}</span>
      </p>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col rounded-[14px] bg-soft px-2 py-2.5 text-center">
      <Text size="12px" c="dimmed">
        {label}
      </Text>
      <Text fw={700} size="15px">
        {value}
      </Text>
    </div>
  );
}

function TargetBar({ fraction, remainingKg }: { fraction: number; remainingKg: number }) {
  const percent = Math.round(fraction * 100);
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="progressbar"
        aria-label="Progresso até o peso desejado"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 overflow-hidden rounded-full bg-soft"
      >
        <div className="h-full rounded-full bg-prim" style={{ width: `${percent}%` }} />
      </div>
      <Text size="13px" fw={600}>
        {remainingKg === 0
          ? "Peso desejado alcançado 🎉"
          : `${percent}% do caminho · faltam ${show(remainingKg, "kg")}`}
      </Text>
    </div>
  );
}

export function GoalSummary({ profile, weights }: { profile: Profile; weights: Weight[] }) {
  const progress = weightProgress(weights, profile.targetKg);
  return (
    <Paper component="section" className="flex flex-col gap-3 p-4">
      <BigNumber label="Meta por dia" value={profile.dailyGoal.toLocaleString("pt-BR")} unit="kcal" />
      <div className="grid grid-cols-3 gap-2">
        <Tile label="Começo" value={show(progress?.startKg, "kg")} />
        <Tile label="Agora" value={show(progress?.currentKg, "kg")} />
        <Tile label="Desejado" value={show(profile.targetKg, "kg")} />
      </div>
      {progress?.fraction != null && progress.remainingKg != null ? (
        <TargetBar fraction={progress.fraction} remainingKg={progress.remainingKg} />
      ) : (
        <Text size="13px" c="dimmed">
          Registre seu peso e o peso desejado para acompanhar o progresso.
        </Text>
      )}
    </Paper>
  );
}

const CHART = { width: 320, height: 120, pad: 8 };

function WeightChart({ weights, targetKg }: { weights: Weight[]; targetKg: number | null }) {
  const points = [...weights].reverse();
  const values = [...points.map((w) => w.kg), ...(targetKg == null ? [] : [targetKg])];
  const low = Math.min(...values) - 1;
  const high = Math.max(...values) + 1;
  const x = (index: number) => CHART.pad + (index * (CHART.width - 2 * CHART.pad)) / (points.length - 1);
  const y = (kg: number) => CHART.pad + ((high - kg) * (CHART.height - 2 * CHART.pad)) / (high - low);

  return (
    <figure className="flex w-full max-w-[460px] flex-col gap-1 self-center">
      <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} className="w-full" role="img" aria-label="Evolução do peso">
        {targetKg != null && (
          <line
            x1={CHART.pad}
            x2={CHART.width - CHART.pad}
            y1={y(targetKg)}
            y2={y(targetKg)}
            stroke="var(--muted)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
        )}
        <polyline
          points={points.map((w, i) => `${x(i)},${y(w.kg)}`).join(" ")}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((w, i) => (
          <circle key={w.date} cx={x(i)} cy={y(w.kg)} r="3.5" fill="var(--accent)" />
        ))}
      </svg>
      <figcaption className="flex justify-between text-xs text-muted">
        <span>{br(points[0]!.date)}</span>
        {targetKg != null && <span>- - - desejado</span>}
        <span>{br(points.at(-1)!.date)}</span>
      </figcaption>
    </figure>
  );
}

export function WeightSummary({ profile, weights }: { profile: Profile; weights: Weight[] }) {
  const progress = weightProgress(weights, profile.targetKg);
  if (!progress)
    return (
      <Paper className="p-4">
        <Text size="sm" c="dimmed">
          Nenhum peso registrado ainda. Registre o primeiro para ver sua evolução.
        </Text>
      </Paper>
    );

  return (
    <Paper component="section" className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <BigNumber label="Peso atual" value={progress.currentKg.toLocaleString("pt-BR")} unit="kg" />
        {weights.length > 1 && (
          <span className="rounded-full bg-soft px-3 py-1.5 text-[13px] font-semibold">
            {signed(progress.changeKg)} desde {br(progress.startDate)}
          </span>
        )}
      </div>
      {weights.length > 1 ? (
        <WeightChart weights={weights} targetKg={profile.targetKg} />
      ) : (
        <Text size="13px" c="dimmed">
          O gráfico aparece a partir do segundo registro.
        </Text>
      )}
    </Paper>
  );
}

export function WeightRecords({ weights }: { weights: Weight[] }) {
  if (weights.length === 0) return null;
  return (
    <Paper component="section" className="flex flex-col px-3.5 py-3">
      <Title order={3} fz={15}>
        Registros
      </Title>
      <ul className="max-h-60 overflow-y-auto">
        {weights.map((w, index) => {
          const previous = weights[index + 1];
          return (
            <li key={w.date} className="flex items-center gap-3 border-t border-line py-2.5 text-sm first:border-t-0">
              <span className="flex-1">{br(w.date)}</span>
              {previous && (
                <span className="text-xs text-muted">{signed(Math.round((w.kg - previous.kg) * 10) / 10)}</span>
              )}
              <strong>{show(w.kg, "kg")}</strong>
            </li>
          );
        })}
      </ul>
    </Paper>
  );
}
