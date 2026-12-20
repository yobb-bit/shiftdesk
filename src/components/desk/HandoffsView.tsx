"use client";

import { useState } from "react";
import { Check, Copy, FileText } from "lucide-react";
import { formatClockTime } from "@/lib/format";
import type { DeskState, ShiftHandoff } from "@/lib/types";

interface HandoffsViewProps {
  state: DeskState;
  onAddHandoff: (handoff: ShiftHandoff) => void;
}

function FormattedBriefing({ markdown }: { markdown: string }) {
  const lines = markdown.split("\n");
  return (
    <div className="mt-3.5 space-y-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("## ")) {
          return (
            <h4
              key={idx}
              className="font-display text-[16px] font-bold tracking-[-0.015em] text-[var(--ink-primary)]"
            >
              {trimmed.slice(3)}
            </h4>
          );
        }
        if (trimmed.startsWith("### ")) {
          return (
            <h5
              key={idx}
              className="pt-2 text-[14px] font-bold text-[var(--accent)]"
            >
              {trimmed.slice(4)}
            </h5>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              <span className="text-[var(--ink-primary)]">
                {trimmed.slice(2)}
              </span>
            </div>
          );
        }
        return (
          <p key={idx} className="text-[13px] text-[var(--ink-subtle)]">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export function HandoffsView({ state, onAddHandoff }: HandoffsViewProps) {
  const [shiftLabel, setShiftLabel] = useState("Peak US Evening Shift");
  const [agentName, setAgentName] = useState("John Kent");
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const openConvs = state.conversations.filter((c) => c.status !== "resolved");
  const urgentCount = openConvs.filter(
    (c) => c.priority === "urgent" || c.priority === "high"
  ).length;
  const restockCount = openConvs.filter((c) => {
    const ord = state.orders.find((o) => o.id === c.linkedOrderId);
    return ord?.fulfillmentState === "restocking" || ord?.stockTier === "empty";
  }).length;
  const resolvedCount = state.conversations.filter(
    (c) => c.status === "resolved"
  ).length;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!shiftLabel.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state,
          shiftLabel: shiftLabel.trim(),
          agentName: agentName.trim() || "John Kent",
          postToDiscord: true,
        }),
      });
      if (res.ok) {
        const handoff = (await res.json()) as ShiftHandoff;
        onAddHandoff(handoff);
      }
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy(handoff: ShiftHandoff) {
    try {
      await navigator.clipboard.writeText(handoff.summaryMd);
      setCopiedId(handoff.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 overflow-y-auto px-5 py-6">
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <h1 className="font-display text-[22px] font-extrabold tracking-[-0.025em] text-[var(--ink-primary)]">
          Shift handoffs
        </h1>
        <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
          Summarize open escalations, SLA risks, and restock blockers before the
          next operator takes over.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border-2 border-[var(--border-ink)] bg-[var(--border-hairline)] shadow-[4px_4px_0_var(--border-ink)] sm:grid-cols-4">
        {[
          {
            label: "Open tickets",
            value: openConvs.length,
            tone: "text-[var(--ink-primary)]",
          },
          {
            label: "Urgent or high",
            value: urgentCount,
            tone: "text-[var(--status-warning)]",
          },
          {
            label: "Restock blockers",
            value: restockCount,
            tone: "text-[var(--accent)]",
          },
          {
            label: "Resolved this shift",
            value: resolvedCount,
            tone: "text-[var(--status-shopify)]",
          },
        ].map((metric) => (
          <div key={metric.label} className="bg-[var(--bg-surface)] p-4">
            <div className="text-[13px] text-[var(--ink-subtle)]">
              {metric.label}
            </div>
            <div
              className={`font-display mt-1 text-[24px] font-extrabold tabular ${metric.tone}`}
            >
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleGenerate}
        className="card-chunky-sm mt-6 rounded-2xl p-5"
      >
        <h2 className="text-[16px] font-bold text-[var(--ink-primary)]">
          Generate end-of-shift briefing
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="shift-label-input"
              className="block text-[13px] font-medium text-[var(--ink-secondary)]"
            >
              Shift label
            </label>
            <input
              id="shift-label-input"
              value={shiftLabel}
              onChange={(e) => setShiftLabel(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="operator-name-input"
              className="block text-[13px] font-medium text-[var(--ink-secondary)]"
            >
              Outgoing operator
            </label>
            <input
              id="operator-name-input"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={generating}
              className="btn-chunky-primary flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-bold disabled:opacity-60"
            >
              <FileText className="h-4 w-4" />
              <span>
                {generating ? "Generating..." : "Create shift handoff"}
              </span>
            </button>
          </div>
        </div>
      </form>

      <div className="mt-6 space-y-4">
        <h2 className="text-[16px] font-bold text-[var(--ink-primary)]">
          Recent handoffs ({state.handoffs.length})
        </h2>

        {state.handoffs.map((handoff) => (
          <article
            key={handoff.id}
            className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3.5">
              <div>
                <h3 className="text-[14px] font-bold text-[var(--ink-primary)]">
                  {handoff.shiftLabel}
                </h3>
                <p className="text-[13px] text-[var(--ink-subtle)]">
                  {handoff.createdBy} · {formatClockTime(handoff.createdAt)} ·{" "}
                  {handoff.postedToDiscord
                    ? `Posted to ${state.workspace.handoffChannelName}`
                    : "Saved in workspace"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(handoff)}
                className="btn-chunky-secondary flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-bold"
              >
                {copiedId === handoff.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--status-shopify)]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy for Discord</span>
                  </>
                )}
              </button>
            </div>

            <FormattedBriefing markdown={handoff.summaryMd} />
          </article>
        ))}
      </div>
    </main>
  );
}
