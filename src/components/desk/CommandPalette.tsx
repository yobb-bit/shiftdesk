"use client";

import { useEffect, useMemo, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import type { DeskView } from "./TopBar";
import type { Conversation, Customer, Order } from "@/lib/types";

interface CommandPaletteProps {
  open: boolean;
  conversations: Conversation[];
  customers: Customer[];
  orders: Order[];
  onClose: () => void;
  onSelectConversation: (id: string) => void;
  onChangeView: (view: DeskView) => void;
  onTriggerSimEvent: () => void;
  onRequestAiDraft: () => void;
}

interface PaletteItem {
  id: string;
  group: "actions" | "tickets";
  label: string;
  meta: string;
  run: () => void;
}

export function CommandPalette({
  open,
  conversations,
  customers,
  orders,
  onClose,
  onSelectConversation,
  onChangeView,
  onTriggerSimEvent,
  onRequestAiDraft,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();

    const allActionItems: PaletteItem[] = [
      {
        id: "act-ai",
        group: "actions",
        label: "Draft grounded AI reply for active ticket",
        meta: "Shift+A",
        run: () => {
          onChangeView("inbox");
          onRequestAiDraft();
          onClose();
        },
      },
      {
        id: "act-sim",
        group: "actions",
        label: "Inject Rush-Hour Simulator inbound event",
        meta: "+1 event",
        run: () => {
          onChangeView("inbox");
          onTriggerSimEvent();
          onClose();
        },
      },
      {
        id: "act-handoffs",
        group: "actions",
        label: "Open Shift handoffs briefing",
        meta: "View",
        run: () => {
          onChangeView("handoffs");
          onClose();
        },
      },
      {
        id: "act-settings",
        group: "actions",
        label: "Open Macros, SLA & SOP settings",
        meta: "View",
        run: () => {
          onChangeView("settings");
          onClose();
        },
      },
    ];
    const actionItems = allActionItems.filter(
      (a) => !q || a.label.toLowerCase().includes(q)
    );

    const ticketItems: PaletteItem[] = conversations
      .filter((conv) => {
        if (!q) return true;
        const customer = customers.find((c) => c.id === conv.customerId);
        const order = orders.find((o) => o.id === conv.linkedOrderId);
        return (
          conv.subject.toLowerCase().includes(q) ||
          customer?.displayName.toLowerCase().includes(q) ||
          order?.orderNumber.toLowerCase().includes(q)
        );
      })
      .slice(0, 6)
      .map((conv) => {
        const customer = customers.find((c) => c.id === conv.customerId);
        const order = orders.find((o) => o.id === conv.linkedOrderId);
        return {
          id: `tkt-${conv.id}`,
          group: "tickets",
          label: `${order ? `${order.orderNumber} · ` : ""}${
            customer?.displayName || "Buyer"
          }: ${conv.subject}`,
          meta: conv.status,
          run: () => {
            onChangeView("inbox");
            onSelectConversation(conv.id);
            onClose();
          },
        };
      });

    return [...actionItems, ...ticketItems];
  }, [
    query,
    conversations,
    customers,
    orders,
    onChangeView,
    onRequestAiDraft,
    onTriggerSimEvent,
    onSelectConversation,
    onClose,
  ]);

  if (!open) return null;

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const actionRows = items.filter((i) => i.group === "actions");
  const ticketRows = items.filter((i) => i.group === "tickets");

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="card-chunky w-full max-w-xl overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--ink-subtle)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                onClose();
              } else if (e.key === "ArrowDown" && items.length > 0) {
                e.preventDefault();
                setActiveIndex((i) => (i + 1) % items.length);
              } else if (e.key === "ArrowUp" && items.length > 0) {
                e.preventDefault();
                setActiveIndex((i) => (i - 1 + items.length) % items.length);
              } else if (e.key === "Enter" && items[safeIndex]) {
                e.preventDefault();
                items[safeIndex].run();
              }
            }}
            placeholder="Jump to order #, buyer, or run an ops action..."
            className="w-full bg-transparent text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
          />
          <kbd className="kbd-cap">Esc</kbd>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {items.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-[var(--ink-subtle)]">
              No matching commands or tickets.
            </div>
          ) : (
            <>
              {actionRows.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[13px] font-medium text-[var(--ink-subtle)]">
                    Quick actions
                  </div>
                  {actionRows.map((item) => {
                    const globalIdx = items.findIndex((x) => x.id === item.id);
                    const active = globalIdx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={item.run}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[14px] transition-colors ${
                          active
                            ? "bg-[var(--accent-soft)] font-semibold text-[var(--ink-primary)]"
                            : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-2)]"
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="shrink-0 text-[13px] text-[var(--ink-subtle)]">
                          {item.meta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {ticketRows.length > 0 && (
                <div className="p-2">
                  <div className="px-2.5 py-1 text-[13px] font-medium text-[var(--ink-subtle)]">
                    Tickets and orders
                  </div>
                  {ticketRows.map((item) => {
                    const globalIdx = items.findIndex((x) => x.id === item.id);
                    const active = globalIdx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={item.run}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[14px] transition-colors ${
                          active
                            ? "bg-[var(--accent-soft)] font-semibold text-[var(--ink-primary)]"
                            : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-2)]"
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="shrink-0 text-[13px] capitalize text-[var(--ink-subtle)]">
                          {item.meta}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-surface-2)] px-4 py-2 text-[13px] text-[var(--ink-subtle)]">
          <span>↑ ↓ navigate</span>
          <span className="inline-flex items-center gap-1">
            <CornerDownLeft className="h-3.5 w-3.5" />
            <span>run selected</span>
          </span>
        </div>
      </div>
    </div>
  );
}
