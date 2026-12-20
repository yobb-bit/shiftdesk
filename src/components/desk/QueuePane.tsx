"use client";

import { Search } from "lucide-react";
import { ChannelIcon, getInitials } from "./ChannelIcon";
import { computeSlaDisplay, formatRelativeTime } from "@/lib/format";
import type { Conversation, Customer, Message, Order } from "@/lib/types";

export type QueueFilter = "open" | "urgent" | "resolved";

interface QueuePaneProps {
  conversations: Conversation[];
  allConversations: Conversation[];
  customers: Customer[];
  orders: Order[];
  messages: Message[];
  selectedId: string;
  filter: QueueFilter;
  searchQuery: string;
  nowMs: number;
  onSelect: (id: string) => void;
  onChangeFilter: (filter: QueueFilter) => void;
  onChangeSearch: (query: string) => void;
}

export function QueuePane({
  conversations,
  allConversations,
  customers,
  orders,
  messages,
  selectedId,
  filter,
  searchQuery,
  nowMs,
  onSelect,
  onChangeFilter,
  onChangeSearch,
}: QueuePaneProps) {
  const openCount = allConversations.filter((c) => c.status !== "resolved").length;
  const urgentCount = allConversations.filter(
    (c) =>
      c.status !== "resolved" &&
      (c.priority === "urgent" || c.priority === "high")
  ).length;
  const resolvedCount = allConversations.filter(
    (c) => c.status === "resolved"
  ).length;

  return (
    <aside className="flex h-full flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="space-y-2.5 border-b border-[var(--border-hairline)] p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-subtle)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search order #, buyer, or message"
            className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] transition-colors focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div
          role="tablist"
          aria-label="Queue filter"
          className="grid grid-cols-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-0.5"
        >
          {(
            [
              { id: "open", label: "Open", count: openCount },
              { id: "urgent", label: "Urgent", count: urgentCount },
              { id: "resolved", label: "Done", count: resolvedCount },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onChangeFilter(tab.id)}
                className={`pressable rounded-md py-1 text-[13px] font-semibold ${
                  active
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span className="tabular">
                  {tab.label} {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
        {conversations.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-[var(--ink-secondary)]">
            No tickets match this filter right now.
          </div>
        ) : (
          conversations.map((conv) => {
            const customer = customers.find((c) => c.id === conv.customerId);
            const order = orders.find((o) => o.id === conv.linkedOrderId);
            const convMessages = messages.filter(
              (m) => m.conversationId === conv.id
            );
            const lastMsg = convMessages[convMessages.length - 1];
            const sla = computeSlaDisplay(
              conv.firstResponseDueAt,
              conv.firstRespondedAt,
              conv.status,
              nowMs
            );
            const isSelected = conv.id === selectedId;

            const slaColor =
              sla.state === "breached"
                ? "text-[var(--status-danger)] font-bold"
                : sla.state === "warning"
                ? "text-[var(--status-warning)] font-bold"
                : "text-[var(--ink-subtle)]";

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv.id)}
                className={`queue-row block w-full border-l-[3px] px-3.5 py-3 text-left transition-colors ${
                  isSelected
                    ? "border-l-[var(--accent)] bg-[var(--bg-surface-2)]"
                    : "border-l-transparent"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[13px] font-bold ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface-2)] text-[var(--ink-secondary)]"
                    }`}
                    aria-hidden="true"
                  >
                    {getInitials(customer?.displayName || "?")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-[14px] font-semibold text-[var(--ink-primary)]">
                          {customer?.displayName || "Unknown buyer"}
                        </span>
                        {conv.unread && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                            aria-label="Unread"
                          />
                        )}
                      </div>
                      <span className={`shrink-0 text-[13px] tabular ${slaColor}`}>
                        {sla.label}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate text-[13px] font-medium text-[var(--ink-primary)]">
                      {order && (
                        <span className="mr-1.5 font-bold text-[var(--accent)] tabular">
                          {order.orderNumber}
                        </span>
                      )}
                      {conv.subject}
                    </p>

                    {lastMsg && (
                      <p className="mt-1 line-clamp-1 text-[13px] text-[var(--ink-subtle)]">
                        {lastMsg.direction === "internal" ? "Note: " : ""}
                        {lastMsg.body}
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-between gap-2 text-[13px] text-[var(--ink-subtle)]">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5">
                          {conv.channelsUsed.map((ch) => (
                            <ChannelIcon
                              key={ch}
                              channel={ch}
                              className="h-3.5 w-3.5"
                            />
                          ))}
                        </span>
                        {conv.channelsUsed.length > 1 && (
                          <span className="font-semibold text-[var(--ink-primary)]">
                            Merged
                          </span>
                        )}
                        {conv.priority === "urgent" && (
                          <span className="font-semibold text-[var(--status-danger)]">
                            Urgent
                          </span>
                        )}
                        {conv.priority === "high" && (
                          <span className="font-semibold text-[var(--status-warning)]">
                            High
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 tabular">
                        {formatRelativeTime(conv.lastMessageAt, nowMs)}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-surface-2)] px-3.5 py-2 text-[13px] text-[var(--ink-subtle)]">
        <span className="flex items-center gap-1.5">
          <kbd className="kbd-cap">J</kbd>
          <kbd className="kbd-cap">K</kbd>
          <span>move</span>
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd-cap">R</kbd>
          <span>reply</span>
          <kbd className="kbd-cap">E</kbd>
          <span>done</span>
        </span>
      </div>
    </aside>
  );
}
