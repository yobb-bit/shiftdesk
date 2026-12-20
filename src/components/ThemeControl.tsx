"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "shiftdesk_theme_v4";

export function useShiftDeskTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === "dark") {
        setTheme("dark");
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        setTheme("light");
        document.documentElement.setAttribute("data-theme", "light");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  function setExplicitTheme(next: "light" | "dark") {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  return { theme, toggleTheme, setExplicitTheme };
}

export function ThemePillToggle({
  theme,
  onSelect,
}: {
  theme: "light" | "dark";
  onSelect: (mode: "light" | "dark") => void;
}) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="grid grid-cols-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-1"
    >
      <button
        type="button"
        onClick={() => onSelect("light")}
        aria-pressed={theme === "light"}
        className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[0.875rem] font-bold transition-colors ${
          theme === "light"
            ? "border border-[#16130F] bg-[#FFFFFF] text-[#16130F]"
            : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        }`}
      >
        <Sun className="h-3.5 w-3.5" />
        <span>Light</span>
      </button>
      <button
        type="button"
        onClick={() => onSelect("dark")}
        aria-pressed={theme === "dark"}
        className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[0.875rem] font-bold transition-colors ${
          theme === "dark"
            ? "border border-[#F5EFE6] bg-[#1B1815] text-[#F5EFE6]"
            : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        }`}
      >
        <Moon className="h-3.5 w-3.5" />
        <span>Dark</span>
      </button>
    </div>
  );
}

export function ThemeToggleButton({
  theme,
  onToggle,
}: {
  theme: "light" | "dark";
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="pressable flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-2)]"
      aria-label={
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      }
      title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    >
      {theme === "light" ? (
        <Moon className="h-4 w-4" />
      ) : (
        <Sun className="h-4 w-4" />
      )}
    </button>
  );
}

export function ShiftDeskLogoMark({ size = 28 }: { size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="font-display inline-flex shrink-0 items-center justify-center border-2 border-[#16130F] bg-[#D7552C] text-[14px] font-extrabold text-white shadow-[2px_2px_0_#16130F]"
      aria-hidden="true"
    >
      S
    </span>
  );
}
