"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ShiftDeskEmblem } from "@/components/ShiftDeskLogo";
import {
  ThemePillToggle,
  useShiftDeskTheme,
} from "@/components/ThemeControl";

export function WorkspaceAccessGate() {
  const { theme, setExplicitTheme } = useShiftDeskTheme();
  const [email, setEmail] = useState("");
  const [licenseKey, setLicenseKey] = useState("");
  const [statusError, setStatusError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !licenseKey.trim()) {
      setStatusError("Enter both your work email and paid workspace license key.");
      return;
    }
    setStatusError(
      "Workspace license key not recognized. Active ShiftDesk workspaces require a paid license."
    );
  }

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
        <Link
          href="/"
          className="font-display inline-flex items-center gap-2.5 text-[1.25rem] font-extrabold tracking-[-0.04em] text-[var(--ink-primary)] no-underline"
        >
          <ShiftDeskEmblem size={24} />
          <span>ShiftDesk</span>
        </Link>
        <div className="w-[152px]">
          <ThemePillToggle theme={theme} onSelect={setExplicitTheme} />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center px-6 py-12">
        <div className="border-[3px] border-[#16130F] bg-[var(--bg-surface)] p-7 shadow-[8px_8px_0_#D7552C]">
          <h1 className="font-display text-[1.75rem] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
            Workspace sign in
          </h1>
          <p className="mt-2 text-[0.9375rem] leading-[1.55] text-[var(--ink-secondary)]">
            ShiftDesk is a paid support desk. Enter your licensed workspace
            credentials to open your team queue.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="ws-email"
                className="block text-[0.875rem] font-bold text-[var(--ink-primary)]"
              >
                Work email
              </label>
              <input
                id="ws-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setStatusError("");
                }}
                placeholder="ops@yourstore.com"
                className="mt-1.5 h-11 w-full border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[0.9375rem] text-[var(--ink-primary)] focus:border-[#D7552C] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="ws-key"
                className="block text-[0.875rem] font-bold text-[var(--ink-primary)]"
              >
                License key
              </label>
              <input
                id="ws-key"
                type="password"
                value={licenseKey}
                onChange={(e) => {
                  setLicenseKey(e.target.value);
                  setStatusError("");
                }}
                placeholder="SD-LIVE-XXXX-XXXX"
                className="mt-1.5 h-11 w-full border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[0.9375rem] text-[var(--ink-primary)] focus:border-[#D7552C] focus:outline-none"
                required
              />
            </div>

            {statusError && (
              <p
                role="alert"
                className="border border-[#D7552C] bg-[var(--accent-soft)] px-3 py-2 text-[0.875rem] font-medium text-[var(--ink-primary)]"
              >
                {statusError}
              </p>
            )}

            <button
              type="submit"
              className="btn-vermilion w-full px-5 py-3 text-[0.9375rem]"
            >
              <span>Sign in to workspace</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-[0.875rem]">
            <span className="text-[var(--ink-secondary)]">Need a license?</span>
            <Link
              href="/#pricing"
              className="font-bold text-[#D7552C] no-underline hover:underline"
            >
              View pricing →
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[var(--border-hairline)] px-6 py-4 text-center text-[0.875rem] text-[var(--ink-secondary)]">
        <Link href="/" className="font-bold text-[var(--ink-primary)] no-underline hover:underline">
          ← Back to ShiftDesk
        </Link>
      </footer>
    </div>
  );
}
