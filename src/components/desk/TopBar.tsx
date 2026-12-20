"use client";

import Link from "next/link";
import { Command, Play, RotateCcw, Square, Zap } from "lucide-react";
import { ShiftDeskLogoMark, ThemeToggleButton } from "@/components/ThemeControl";

export type DeskView = "inbox" | "handoffs" | "settings";

interface TopBarProps {
  workspaceName: string;
  activeView: DeskView;
  onChangeView: (view: DeskView) => void;
  openCount: number;
  urgentCount: number;
  simRunning: boolean;
  onToggleSim: () => void;
  onTriggerOneEvent: () => void;
  onOpenCommandPalette: () => void;
  onResetDemo: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function TopBar({
  workspaceName,
  activeView,
  onChangeView,
  openCount,
  urgentCount,
  simRunning,
  onToggleSim,
  onTriggerOneEvent,
  onOpenCommandPalette,
  onResetDemo,
  theme,
  onToggleTheme,
}: TopBarProps) {
  const navItems = [
    { id: "inbox", label: `Inbox (${openCount})` },
    { id: "handoffs", label: "Shift handoffs" },
    { id: "settings", label: "Settings" },
  ] as const;

  return (
    <header className="shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-header)] px-3 py-2 md:px-4 md:py-0">
      <div className="flex items-center justify-between gap-3 md:h-14">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--ink-primary)]"
            title="Back to ShiftDesk home"
          >
            <ShiftDeskLogoMark size={26} />
            <span className="font-display text-[17px] font-bold tracking-[-0.03em]">
              ShiftDesk
            </span>
            <span className="hidden text-[13px] font-medium text-[var(--ink-subtle)] xl:inline">
              / {workspaceName}
            </span>
          </Link>

          {/* Desktop single-line nav */}
          <nav
            aria-label="Primary workspace navigation"
            className="hidden items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-0.5 md:flex"
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  className={`pressable whitespace-nowrap rounded-md px-3 py-1 text-[13px] font-bold ${
                    active
                      ? "border border-[var(--ink-primary)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[2px_2px_0_var(--accent)]"
                      : "border border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span className="tabular">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[13px] font-medium text-[var(--ink-secondary)] xl:inline-flex">
            <span
              className="h-2 w-2 rounded-full bg-[var(--status-shopify)]"
              aria-hidden="true"
            />
            <span>Peak US shift</span>
            {urgentCount > 0 && (
              <span className="font-bold text-[var(--accent)] tabular">
                · {urgentCount} urgent
              </span>
            )}
          </span>

          <div className="hidden items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] p-0.5 sm:flex">
            <button
              type="button"
              onClick={onToggleSim}
              className={`pressable flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[13px] font-semibold ${
                simRunning
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
              title="Stream realistic Discord, Email, and Shopify rush-hour traffic"
            >
              {simRunning ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span>{simRunning ? "Stop rush sim" : "Rush-hour sim"}</span>
            </button>
            <button
              type="button"
              onClick={onTriggerOneEvent}
              className="pressable flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-[13px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
              title="Inject one inbound event right now"
            >
              <Zap className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>+1 event</span>
            </button>
          </div>

          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="pressable flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-primary)]"
            aria-label="Open command palette"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">K</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="pressable flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-primary)]"
            title="Reset demo workspace"
            aria-label="Reset demo workspace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile full-width segmented nav */}
      <nav
        aria-label="Mobile workspace navigation"
        className="mt-2 grid grid-cols-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-0.5 md:hidden"
      >
        {navItems.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`pressable whitespace-nowrap rounded-md py-1.5 text-[13px] font-semibold ${
                active
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <span className="tabular">
                {item.id === "handoffs" ? "Handoffs" : item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
