"use client";

export interface ShiftDeskEmblemProps {
  size?: number;
  className?: string;
}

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
      <rect x="7" y="7" width="52" height="52" fill="#16130F" />
      <rect
        x="3"
        y="3"
        width="52"
        height="52"
        fill="#D7552C"
        stroke="#16130F"
        strokeWidth="3"
      />
      <rect
        x="12"
        y="14"
        width="34"
        height="13"
        fill="#FFFFFF"
        stroke="#16130F"
        strokeWidth="2.5"
      />
      <rect
        x="12"
        y="31"
        width="34"
        height="13"
        fill="#FFE103"
        stroke="#16130F"
        strokeWidth="2.5"
      />
      <path
        d="M19 20.5H31"
        stroke="#16130F"
        strokeWidth="2.5"
        strokeLinecap="square"
      />
      <path
        d="M27 37.5H39"
        stroke="#16130F"
        strokeWidth="2.5"
        strokeLinecap="square"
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
      <ShiftDeskEmblem size={compact ? 26 : 32} />
      <span
        className={`font-display font-extrabold tracking-[-0.04em] text-[var(--ink-primary)] ${
          compact ? "text-[1.125rem]" : "text-[1.375rem]"
        }`}
      >
        ShiftDesk
      </span>
    </span>
  );
}
