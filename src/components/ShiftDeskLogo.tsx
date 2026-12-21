"use client";

export interface ShiftDeskEmblemProps {
  size?: number;
  className?: string;
}

/**
 * ShiftDesk Brand Mark — Concept 06 "Sliced Shift S"
 * Two identical architectural halves shifted horizontally by 8px on a 64x64 grid.
 */
export function ShiftDeskEmblem({
  size = 32,
  className = "",
}: ShiftDeskEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className ? `shrink-0 ${className}` : "shrink-0"}
      aria-hidden="true"
    >
      {/* Top half shifted right (Burnt Vermilion) */}
      <path d="M16 7H56V17H26V22H56V30H16V7Z" fill="#D7552C" />
      {/* Bottom half shifted left (Theme Ink) */}
      <path
        d="M8 34H48V57H8V47H38V42H8V34Z"
        fill="var(--ink-primary, #16130F)"
      />
    </svg>
  );
}

export interface ShiftDeskWordmarkProps {
  compact?: boolean;
  className?: string;
}

export function ShiftDeskWordmark({
  compact = false,
  className = "",
}: ShiftDeskWordmarkProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center ${
        compact ? "gap-2" : "gap-2.5"
      } ${className}`}
    >
      <ShiftDeskEmblem size={compact ? 24 : 28} />
      <span
        className={`font-display font-extrabold tracking-[-0.04em] text-[var(--ink-primary)] ${
          compact ? "text-[1.125rem]" : "text-[1.45rem]"
        }`}
      >
        ShiftDesk
      </span>
    </span>
  );
}
