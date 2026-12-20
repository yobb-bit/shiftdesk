"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  CornerDownLeft,
  GitMerge,
  Send,
  Sparkles,
} from "lucide-react";
import { ChannelIcon, getInitials } from "./ChannelIcon";
import {
  computeSlaDisplay,
  formatChannelName,
  formatClockTime,
} from "@/lib/format";
import { filterMacros, renderMacroTemplate } from "@/lib/macros";
import type {
  AiDraftResult,
  Channel,
  Conversation,
  Customer,
  Macro,
  Message,
  MessageChannel,
  Order,
} from "@/lib/types";

interface ThreadPaneProps {
  conversation?: Conversation;
  customer?: Customer;
  order?: Order;
  messages: Message[];
  macros: Macro[];
  nowMs: number;
  composerRef: React.RefObject<HTMLTextAreaElement | null>;
  composerMode: "reply" | "note";
  onChangeComposerMode: (mode: "reply" | "note") => void;
  aiDraft: AiDraftResult | null;
  aiLoading: boolean;
  onRequestAiDraft: () => void;
  onClearAiDraft: () => void;
  onSendMessage: (payload: {
    body: string;
    channel: MessageChannel;
    direction: "outbound" | "internal";
    aiAssisted?: boolean;
    macroUsedId?: string;
  }) => void;
  onToggleResolve: () => void;
  onChangePriority: (priority: Conversation["priority"]) => void;
}

export function ThreadPane({
  conversation,
  customer,
  order,
  messages,
  macros,
  nowMs,
  composerRef,
  composerMode,
  onChangeComposerMode,
  aiDraft,
  aiLoading,
  onRequestAiDraft,
  onClearAiDraft,
  onSendMessage,
  onToggleResolve,
  onChangePriority,
}: ThreadPaneProps) {
  const [draftText, setDraftText] = useState("");
  const [replyChannel, setReplyChannel] = useState<Channel>("discord");
  const [usedAi, setUsedAi] = useState(false);
  const [usedMacroId, setUsedMacroId] = useState<string | undefined>(undefined);
  const [macroIndex, setMacroIndex] = useState(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!conversation) return;
    const latestInbound = [...messages]
      .reverse()
      .find((m) => m.direction === "inbound" && m.channel !== "internal_note");
    if (latestInbound && latestInbound.channel !== "internal_note") {
      setReplyChannel(latestInbound.channel);
    } else {
      setReplyChannel(conversation.primaryChannel);
    }
    setDraftText("");
    setUsedAi(false);
    setUsedMacroId(undefined);
    setMacroIndex(0);
  }, [conversation?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, conversation?.id]);

  if (!conversation || !customer) {
    return (
      <section className="hero-wash flex h-full items-center justify-center p-8 text-[14px] text-[var(--ink-secondary)]">
        Select a ticket from the queue to inspect the thread and order context.
      </section>
    );
  }

  const sla = computeSlaDisplay(
    conversation.firstResponseDueAt,
    conversation.firstRespondedAt,
    conversation.status,
    nowMs
  );

  const showMacroMenu =
    composerMode === "reply" &&
    draftText.startsWith("/") &&
    !draftText.includes(" ");
  const matchingMacros = showMacroMenu ? filterMacros(macros, draftText) : [];
  const safeMacroIndex =
    matchingMacros.length > 0 ? macroIndex % matchingMacros.length : 0;

  function handleInsertMacro(macro: Macro) {
    const rendered = renderMacroTemplate(macro.bodyTemplate, {
      customer,
      order,
      agentName: "John Kent",
    });
    setDraftText(rendered);
    setUsedMacroId(macro.id);
    setMacroIndex(0);
    composerRef.current?.focus();
  }

  function handleInsertAiDraft() {
    if (!aiDraft) return;
    setDraftText(aiDraft.draft);
    setReplyChannel(aiDraft.suggestedChannel);
    setUsedAi(true);
    onChangeComposerMode("reply");
    onClearAiDraft();
    composerRef.current?.focus();
  }

  function handleSubmit() {
    const trimmed = draftText.trim();
    if (!trimmed) return;
    if (composerMode === "note") {
      onSendMessage({
        body: trimmed,
        channel: "internal_note",
        direction: "internal",
      });
    } else {
      onSendMessage({
        body: trimmed,
        channel: replyChannel,
        direction: "outbound",
        aiAssisted: usedAi,
        macroUsedId: usedMacroId,
      });
    }
    setDraftText("");
    setUsedAi(false);
    setUsedMacroId(undefined);
  }

  const seenInboundChannels = new Set<string>();
  let stitchBoundaryIndex = -1;
  messages.forEach((msg, idx) => {
    if (msg.direction === "inbound" && msg.channel !== "internal_note") {
      if (seenInboundChannels.size === 1 && !seenInboundChannels.has(msg.channel)) {
        stitchBoundaryIndex = idx;
      }
      seenInboundChannels.add(msg.channel);
    }
  });

  return (
    <section className="hero-wash flex h-full min-w-0 flex-col">
      {/* Thread Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display truncate text-[16px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
              {conversation.subject}
            </h1>
            {order && (
              <span className="shrink-0 text-[14px] font-bold text-[var(--accent)] tabular">
                {order.orderNumber}
              </span>
            )}
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--ink-primary)]">
              {customer.displayName}
            </span>
            <span className="opacity-40">·</span>
            <span>
              {conversation.channelsUsed
                .map((c) => formatChannelName(c))
                .join(" + ")}
            </span>
            <span className="opacity-40">·</span>
            <span
              className={`tabular ${
                sla.state === "breached"
                  ? "font-bold text-[var(--status-danger)]"
                  : sla.state === "warning"
                  ? "font-bold text-[var(--status-warning)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              SLA {sla.label}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="ticket-priority-select">
            Ticket priority
          </label>
          <select
            id="ticket-priority-select"
            value={conversation.priority}
            onChange={(e) =>
              onChangePriority(e.target.value as Conversation["priority"])
            }
            className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-medium text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="low">Low priority</option>
            <option value="normal">Normal priority</option>
            <option value="high">High priority</option>
            <option value="urgent">Urgent</option>
          </select>

          <button
            type="button"
            onClick={onToggleResolve}
            className={`flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-bold ${
              conversation.status === "resolved"
                ? "btn-chunky-primary"
                : "btn-chunky-secondary"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>
              {conversation.status === "resolved" ? "Reopen" : "Resolve"}
            </span>
          </button>
        </div>
      </div>

      {/* Unified Chronological Timeline */}
      <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-5">
        {messages.map((msg, idx) => {
          const isInternal = msg.direction === "internal";
          const isOutbound = msg.direction === "outbound";

          return (
            <div key={msg.id} className="space-y-3.5">
              {idx === stitchBoundaryIndex && (
                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-[var(--border-strong)]" />
                  <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent)]">
                    <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Stitched {formatChannelName(msg.channel)} follow-up into
                      this thread
                    </span>
                  </span>
                  <div className="h-px flex-1 bg-[var(--border-strong)]" />
                </div>
              )}

              <article
                className={`rounded-xl border px-4 py-3.5 ${
                  isInternal
                    ? "w-full border-[var(--status-warning)]/40 border-l-4 border-l-[var(--status-warning)] bg-[var(--bg-note)]"
                    : isOutbound
                    ? "ml-auto max-w-[86%] border-[var(--accent-soft-border)] bg-[var(--bg-outbound)]"
                    : "mr-auto max-w-[86%] border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[13px]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                        isInternal
                          ? "bg-[var(--status-warning)]/20 text-[var(--status-warning)]"
                          : isOutbound
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--bg-surface-2)] text-[var(--ink-secondary)]"
                      }`}
                      aria-hidden="true"
                    >
                      {getInitials(msg.senderName)}
                    </span>
                    <span className="truncate font-semibold text-[var(--ink-primary)]">
                      {msg.senderName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--ink-subtle)]">
                      <ChannelIcon channel={msg.channel} className="h-3.5 w-3.5" />
                      <span>
                        {formatChannelName(msg.channel)}
                        {msg.channelMeta ? ` · ${msg.channelMeta}` : ""}
                      </span>
                    </span>
                    {msg.aiAssisted && (
                      <span className="font-semibold text-[var(--accent)]">
                        · AI assisted
                      </span>
                    )}
                  </div>
                  <time className="shrink-0 text-[var(--ink-subtle)] tabular">
                    {formatClockTime(msg.createdAt)}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[14px] leading-[1.6] text-[var(--ink-primary)]">
                  {msg.body}
                </p>
              </article>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Grounded AI Co-Pilot Suggestion Drawer */}
      {aiDraft && (
        <div className="enter-up mx-5 mb-3 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4 shadow-[3px_3px_0_var(--border-ink)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--accent)]">
              <Sparkles className="h-4 w-4" />
              <span>
                Grounded draft (
                {aiDraft.source === "gemini"
                  ? "Gemini"
                  : "Verified order context"}
                )
              </span>
            </div>
            <button
              type="button"
              onClick={onClearAiDraft}
              className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Dismiss
            </button>
          </div>

          <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ink-primary)]">
            {aiDraft.draft}
          </p>

          <ul className="mt-3 grid gap-1.5 border-t border-[var(--accent-soft-border)] pt-2.5 text-[13px] text-[var(--ink-secondary)] sm:grid-cols-2">
            {aiDraft.citedFacts.map((fact) => (
              <li key={fact} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--accent-soft-border)] pt-3">
            <span className="text-[13px] font-medium text-[var(--ink-secondary)]">
              {aiDraft.suggestedAction || "Review before sending"}
            </span>
            <button
              type="button"
              onClick={handleInsertAiDraft}
              className="btn-chunky-primary flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-bold"
            >
              <span>Insert into reply</span>
              <span className="opacity-80">Tab</span>
            </button>
          </div>
        </div>
      )}

      {/* Cohesive Chunky Floating Composer Dock */}
      <div className="relative px-5 pb-4 pt-1">
        {showMacroMenu && matchingMacros.length > 0 && (
          <div className="popover-up card-chunky-sm absolute bottom-full left-5 right-5 mb-2 overflow-hidden rounded-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface-2)] px-3.5 py-2 text-[13px] font-medium text-[var(--ink-secondary)]">
              <span>Macros with live order variables</span>
              <span className="text-[var(--ink-subtle)]">
                ↑ ↓ select · Enter insert
              </span>
            </div>
            {matchingMacros.map((macro, idx) => {
              const active = idx === safeMacroIndex;
              return (
                <button
                  key={macro.id}
                  type="button"
                  onMouseEnter={() => setMacroIndex(idx)}
                  onClick={() => handleInsertMacro(macro)}
                  className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)]"
                      : "hover:bg-[var(--bg-surface-2)]"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[var(--accent)]">
                      {macro.shortcut}
                    </span>{" "}
                    <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                      {macro.title}
                    </span>
                  </div>
                  <span className="shrink-0 text-[13px] text-[var(--ink-subtle)] tabular">
                    {macro.usageCount} uses
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div
          className={`rounded-2xl border-2 transition-colors ${
            composerMode === "note"
              ? "border-[var(--status-warning)] bg-[var(--bg-note)] shadow-[3px_3px_0_var(--border-ink)]"
              : "border-[var(--border-ink)] bg-[var(--bg-surface)] shadow-[4px_4px_0_var(--border-ink)]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeComposerMode("reply")}
                  className={`pressable rounded-md px-2.5 py-1 text-[13px] font-semibold ${
                    composerMode === "reply"
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => onChangeComposerMode("note")}
                  className={`pressable rounded-md px-2.5 py-1 text-[13px] font-semibold ${
                    composerMode === "note"
                      ? "bg-[var(--status-warning)] text-white"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  Internal note
                </button>
              </div>

              {composerMode === "reply" && (
                <select
                  aria-label="Outbound reply channel"
                  value={replyChannel}
                  onChange={(e) => setReplyChannel(e.target.value as Channel)}
                  className="h-8 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-medium text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="discord">via Discord</option>
                  <option value="email">via Email</option>
                  <option value="shopify_chat">via Shopify Chat</option>
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={onRequestAiDraft}
              disabled={aiLoading}
              className="pressable flex h-8 items-center gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] px-3 text-[13px] font-bold text-[var(--accent)] hover:opacity-90 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{aiLoading ? "Drafting..." : "AI draft (Shift+A)"}</span>
            </button>
          </div>

          <textarea
            ref={composerRef}
            rows={3}
            value={draftText}
            onChange={(e) => {
              setDraftText(e.target.value);
              setMacroIndex(0);
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                handleSubmit();
              } else if (e.key === "Tab" && aiDraft && !draftText) {
                e.preventDefault();
                handleInsertAiDraft();
              } else if (showMacroMenu && matchingMacros.length > 0) {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setMacroIndex((i) => (i + 1) % matchingMacros.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setMacroIndex(
                    (i) => (i - 1 + matchingMacros.length) % matchingMacros.length
                  );
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  handleInsertMacro(matchingMacros[safeMacroIndex]);
                }
              }
            }}
            placeholder={
              composerMode === "note"
                ? "Add an internal ops note for the next shift or fulfiller..."
                : "Write a reply or type / for live macros (/status, /restock, /verify)..."
            }
            className="w-full resize-none bg-transparent px-3.5 py-3 text-[14px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
          />

          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] px-3.5 py-2">
            <span className="text-[13px] text-[var(--ink-subtle)]">
              {composerMode === "reply"
                ? "Type / for macros · Cmd+Enter to send"
                : "Internal only · Cmd+Enter to save"}
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!draftText.trim()}
              className="btn-chunky-primary flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[13px] font-bold disabled:cursor-not-allowed disabled:opacity-40"
            >
              {composerMode === "note" ? (
                <CornerDownLeft className="h-3.5 w-3.5" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>{composerMode === "note" ? "Save note" : "Send reply"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
