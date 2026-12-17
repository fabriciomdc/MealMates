import { type DishArt, dishArt } from "@mealmates/shared";
import type { ReactNode } from "react";

const INK = "#241d63";

const ART: Record<DishArt, ReactNode> = {
  burger: (
    <>
      <path d="M14 29c0-18 36-18 36 0z" fill="#e8a45c" />
      <path d="M13 34h38" stroke="#5fb36a" strokeWidth="6" />
      <rect x="14" y="37" width="36" height="7" rx="3.5" fill="#8a4b32" />
      <path d="M14 47h36c0 9-36 9-36 0z" fill="#e8a45c" />
    </>
  ),
  drink: (
    <>
      <path d="M36 22l8-12" />
      <path d="M18 22h28l-4 31a3 3 0 01-3 3H25a3 3 0 01-3-3z" fill="#f4f5ff" />
      <path d="M20 32h24l-3 21a3 3 0 01-3 2H26a3 3 0 01-3-2z" fill="#f59e6b" />
    </>
  ),
  bread: (
    <>
      <path d="M10 38c0-20 44-20 44 0 0 14-44 14-44 0z" fill="#e8a45c" />
      <path d="M22 30l4 6M31 28l4 6M40 30l4 6" />
    </>
  ),
  jar: (
    <>
      <rect x="20" y="12" width="24" height="9" rx="3" fill="#8ea2ff" />
      <rect x="16" y="23" width="32" height="31" rx="8" fill="#f4f5ff" />
      <rect x="16" y="32" width="32" height="13" fill="#f3b27a" />
    </>
  ),
  wrap: (
    <>
      <path d="M9 42a23 23 0 0146 0z" fill="#f6e3b4" />
      <path d="M15 42c4-6 8 2 12-3s8 4 12-1 7 2 10 4" fill="none" stroke="#d9743f" />
      <path d="M9 47h46" />
    </>
  ),
  bowl: (
    <>
      <circle cx="24" cy="28" r="8" fill="#f6cf5f" />
      <circle cx="39" cy="26" r="9" fill="#f6cf5f" />
      <path d="M10 32h44c0 30-44 30-44 0z" fill="#8ea2ff" />
    </>
  ),
  plate: (
    <>
      <circle cx="32" cy="33" r="23" fill="#f4f5ff" />
      <circle cx="25" cy="28" r="8" fill="#ffffff" />
      <path d="M33 22c13-2 17 12 8 16-9 3-14-8-8-16z" fill="#c9793f" />
      <circle cx="25" cy="43" r="6" fill="#5fb36a" />
    </>
  ),
  fruit: (
    <>
      <path d="M32 21c-6-7-21-3-20 12s12 24 20 19c8 5 19-4 20-19s-14-19-20-12z" fill="#f26d7d" />
      <path d="M32 21c0-5 2-8 5-10" fill="none" />
      <path d="M36 14c5-6 12-4 13-3-3 6-9 7-13 3z" fill="#5fb36a" />
    </>
  ),
  egg: (
    <>
      <path d="M32 10c22 2 27 28 15 39-11 9-34 5-37-11S15 9 32 10z" fill="#ffffff" />
      <circle cx="31" cy="33" r="10" fill="#f6b93b" />
    </>
  ),
};

type RecipeArtProps = { name: string; size?: number; photo?: string };

export function RecipeArt({ name, size = 56, photo }: RecipeArtProps) {
  if (photo)
    return <img src={photo} alt="" width={size} height={size} className="flex-none rounded-2xl object-cover" />;
  return (
    <svg
      className="flex-none rounded-2xl bg-soft"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      stroke={INK}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ART[dishArt(name)]}
    </svg>
  );
}
