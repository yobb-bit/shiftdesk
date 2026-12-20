"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { renderMacroTemplate } from "@/lib/macros";
import type { DeskState, Macro, Workspace } from "@/lib/types";

interface SettingsViewProps {
  state: DeskState;
  onUpdateWorkspace: (patch: Partial<Workspace>) => void;
  onAddMacro: (macro: Omit<Macro, "id" | "usageCount">) => void;
  onDeleteMacro: (id: string) => void;
}

export function SettingsView({
  state,
  onUpdateWorkspace,
  onAddMacro,
  onDeleteMacro,
}: SettingsViewProps) {
  const [shortcut, setShortcut] = useState("");
  const [title, setTitle] = useState("");
  const [bodyTemplate, setBodyTemplate] = useState("");

  const sampleCustomer = state.customers[0];
  const sampleOrder = state.orders[0];
  const livePreview = bodyTemplate.trim()
    ? renderMacroTemplate(bodyTemplate, {
        customer: sampleCustomer,
        order: sampleOrder,
        agentName: "John Kent",
      })
    : "";

  function handleCreateMacro(e: React.FormEvent) {
    e.preventDefault();
    const cleanShortcut = shortcut.trim().startsWith("/")
      ? shortcut.trim().toLowerCase()
      : `/${shortcut.trim().toLowerCase()}`;
    if (
      !cleanShortcut ||
      cleanShortcut === "/" ||
      !title.trim() ||
      !bodyTemplate.trim()
    ) {
      return;
    }
    onAddMacro({
      shortcut: cleanShortcut,
      title: title.trim(),
      bodyTemplate: bodyTemplate.trim(),
      autoTags: [],
    });
    setShortcut("");
    setTitle("");
    setBodyTemplate("");
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 overflow-y-auto px-5 py-6">
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <h1 className="font-display text-[22px] font-extrabold tracking-[-0.025em] text-[var(--ink-primary)]">
          Workspace settings
        </h1>
        <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
          Configure SLA targets, store SOPs that ground the AI Co-Pilot, live
          slash macros, and webhook endpoints.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card-chunky-sm space-y-4 rounded-2xl p-5">
          <h2 className="text-[16px] font-bold text-[var(--ink-primary)]">
            SLA and AI Co-Pilot policies
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ws-name-input"
                className="block text-[13px] font-medium text-[var(--ink-secondary)]"
              >
                Workspace name
              </label>
              <input
                id="ws-name-input"
                value={state.workspace.name}
                onChange={(e) => onUpdateWorkspace({ name: e.target.value })}
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ws-sla-input"
                className="block text-[13px] font-medium text-[var(--ink-secondary)]"
              >
                First-response SLA (mins)
              </label>
              <input
                id="ws-sla-input"
                type="number"
                min={1}
                max={120}
                value={state.workspace.slaFirstResponseMins}
                onChange={(e) =>
                  onUpdateWorkspace({
                    slaFirstResponseMins: Math.max(
                      1,
                      Number(e.target.value) || 15
                    ),
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--ink-primary)] tabular focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ws-policies-textarea"
              className="block text-[13px] font-medium text-[var(--ink-secondary)]"
            >
              Store SOPs (injected into grounded AI drafts)
            </label>
            <textarea
              id="ws-policies-textarea"
              rows={11}
              value={state.workspace.storePoliciesMd}
              onChange={(e) =>
                onUpdateWorkspace({ storePoliciesMd: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-[14px] leading-relaxed text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </section>

        <section className="card-chunky-sm space-y-4 rounded-2xl p-5">
          <h2 className="text-[16px] font-bold text-[var(--ink-primary)]">
            Production integrations
          </h2>
          <p className="text-[14px] text-[var(--ink-secondary)]">
            Demo Mode runs locally with zero setup. Add credentials in{" "}
            <code className="font-semibold text-[var(--accent)]">.env.local</code>{" "}
            to switch on live multi-tenant persistence and webhooks.
          </p>

          <dl className="divide-y divide-[var(--border-hairline)] text-[13px]">
            <div className="py-3">
              <dt className="font-bold text-[var(--ink-primary)]">
                Supabase Postgres + RLS
              </dt>
              <dd className="mt-1 text-[var(--ink-secondary)]">
                Run{" "}
                <code className="font-semibold text-[var(--accent)]">
                  supabase/migrations/001_initial_schema.sql
                </code>{" "}
                and set{" "}
                <code className="font-semibold text-[var(--accent)]">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>
                .
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-bold text-[var(--ink-primary)]">
                Shopify order webhook
              </dt>
              <dd className="mt-1 text-[var(--ink-secondary)]">
                POST{" "}
                <code className="font-semibold text-[var(--accent)]">
                  /api/webhooks/shopify
                </code>{" "}
                verified via{" "}
                <code className="font-semibold text-[var(--accent)]">
                  x-shopify-hmac-sha256
                </code>
                .
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-bold text-[var(--ink-primary)]">
                Discord 2-way ticket bridge
              </dt>
              <dd className="mt-1 text-[var(--ink-secondary)]">
                Run{" "}
                <code className="font-semibold text-[var(--accent)]">
                  python3 bot/discord_bridge.py
                </code>{" "}
                targeting{" "}
                <code className="font-semibold text-[var(--accent)]">
                  /api/webhooks/discord
                </code>
                .
              </dd>
            </div>
            <div className="py-3">
              <dt className="font-bold text-[var(--ink-primary)]">
                Gemini grounded co-pilot
              </dt>
              <dd className="mt-1 text-[var(--ink-secondary)]">
                Set{" "}
                <code className="font-semibold text-[var(--accent)]">
                  GEMINI_API_KEY
                </code>{" "}
                for live Gemini drafts, or leave empty to use the local
                fact-grounded engine.
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card-chunky-sm mt-6 rounded-2xl p-5">
        <div>
          <h2 className="text-[16px] font-bold text-[var(--ink-primary)]">
            Slash macros ({state.macros.length})
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
            Variables: {"{{customer_name}}"}, {"{{order_number}}"},{" "}
            {"{{handle}}"}, {"{{fulfillment_status}}"}, {"{{item_summary}}"},{" "}
            {"{{eta}}"}
          </p>
        </div>

        <form
          onSubmit={handleCreateMacro}
          className="mt-4 space-y-3 border-b border-[var(--border-hairline)] pb-4"
        >
          <div className="grid gap-3 sm:grid-cols-12">
            <input
              value={shortcut}
              onChange={(e) => setShortcut(e.target.value)}
              placeholder="/delay"
              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent)] focus:outline-none sm:col-span-2"
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Macro title"
              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent)] focus:outline-none sm:col-span-3"
            />
            <input
              value={bodyTemplate}
              onChange={(e) => setBodyTemplate(e.target.value)}
              placeholder="Hey {{customer_name}}, {{order_number}} is {{fulfillment_status}}."
              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:border-[var(--accent)] focus:outline-none sm:col-span-5"
            />
            <button
              type="submit"
              className="btn-chunky-primary flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-bold sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add macro</span>
            </button>
          </div>

          {livePreview && (
            <div className="rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] px-3.5 py-2.5 text-[13px]">
              <span className="font-bold text-[var(--accent)]">
                Live preview ({sampleOrder?.orderNumber}):{" "}
              </span>
              <span className="text-[var(--ink-primary)]">{livePreview}</span>
            </div>
          )}
        </form>

        <div className="divide-y divide-[var(--border-hairline)]">
          {state.macros.map((macro) => (
            <div
              key={macro.id}
              className="flex items-start justify-between gap-4 py-3.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[14px]">
                  <span className="font-bold text-[var(--accent)]">
                    {macro.shortcut}
                  </span>
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {macro.title}
                  </span>
                  <span className="text-[13px] text-[var(--ink-subtle)] tabular">
                    · {macro.usageCount} uses
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                  {macro.bodyTemplate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteMacro(macro.id)}
                className="pressable shrink-0 rounded-lg p-1.5 text-[var(--ink-subtle)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                aria-label={`Delete ${macro.shortcut}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
