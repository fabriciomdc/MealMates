export function LogoMark({ width }: { width: number }) {
  return (
    <svg width={width} height={width * 0.64} className="flex-none" viewBox="0 0 150 96" aria-hidden="true">
      <g stroke="#241d63" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="55" cy="48" r="42" fill="#ffffff" />
        <circle cx="95" cy="48" r="42" fill="var(--accent2)" />
        <path d="M75 11.1 A42 42 0 0 1 75 84.9 A42 42 0 0 1 75 11.1 Z" fill="var(--prim)" />
        <circle cx="35" cy="48" r="17" fill="none" />
        <circle cx="115" cy="48" r="17" fill="none" />
        <path d="M75 62 C58 51 62 36 70 38 Q75 39 75 44 Q75 39 80 38 C88 36 92 51 75 62 Z" fill="#ffffff" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <>
      <LogoMark width={150} />
      <h1 className="wordmark desk:!text-[104px] desk:!tracking-[-2px]" aria-label="MealMates">
        <span aria-hidden="true">meal</span>
        <span aria-hidden="true">mates</span>
      </h1>
    </>
  );
}
