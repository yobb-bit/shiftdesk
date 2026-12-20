"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy } from "lucide-react";
import {
  formatCurrency,
  formatFulfillmentLabel,
  formatStockTierLabel,
} from "@/lib/format";
import type {
  Conversation,
  Customer,
  FulfillmentState,
  Order,
  StockTier,
} from "@/lib/types";

interface ContextPaneProps {
  customer?: Customer;
  order?: Order;
  customerConversations: Conversation[];
  activeConversationId?: string;
  onUpdateOrderState: (orderId: string, state: FulfillmentState) => void;
  onUpdateStockTier: (orderId: string, tier: StockTier) => void;
  onUpdateCustomerHandle: (customerId: string, handle: string) => void;
  onUpdateCustomerNotes: (customerId: string, notes: string) => void;
  onEscalateOwner: () => void;
  onSelectConversation: (id: string) => void;
}

const PROGRESS_STEPS: { state: FulfillmentState; shortLabel: string }[] = [
  { state: "unclaimed", shortLabel: "Queued" },
  { state: "claimed", shortLabel: "Claimed" },
  { state: "delivering", shortLabel: "Delivering" },
  { state: "delivered", shortLabel: "Done" },
];

export function ContextPane({
  customer,
  order,
  customerConversations,
  activeConversationId,
  onUpdateOrderState,
  onUpdateStockTier,
  onUpdateCustomerHandle,
  onUpdateCustomerNotes,
  onEscalateOwner,
  onSelectConversation,
}: ContextPaneProps) {
  const [editingHandle, setEditingHandle] = useState(false);
  const [handleInput, setHandleInput] = useState("");
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesInput, setNotesInput] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  }

  if (!customer) {
    return (
      <aside className="flex h-full items-center justify-center border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[13px] text-[var(--ink-subtle)]">
        No customer selected.
      </aside>
    );
  }

  const activeStepIndex = order
    ? PROGRESS_STEPS.findIndex((s) => s.state === order.fulfillmentState)
    : -1;
  const isBlockedState =
    order?.fulfillmentState === "restocking" ||
    order?.fulfillmentState === "issue";

  return (
    <aside className="flex h-full flex-col overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
      {/* Live Order Section */}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-bold text-[var(--ink-primary)]">
            Live order context
          </h2>
          {order && (
            <button
              type="button"
              onClick={() => copyValue("order", order.orderNumber)}
              className="pressable inline-flex items-center gap-1.5 text-[14px] font-bold text-[var(--accent)] tabular hover:opacity-80"
              title="Copy order number"
            >
              <span>{order.orderNumber}</span>
              {copiedKey === "order" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5 opacity-75" />
              )}
            </button>
          )}
        </div>

        {order ? (
          <div className="mt-3.5 space-y-3.5">
            <div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[var(--ink-subtle)]">Delivery stage</span>
                <span
                  className={
                    isBlockedState
                      ? "font-bold text-[var(--status-warning)]"
                      : order.fulfillmentState === "delivered"
                      ? "font-bold text-[var(--status-shopify)]"
                      : "font-bold text-[var(--ink-primary)]"
                  }
                >
                  {formatFulfillmentLabel(order.fulfillmentState)}
                </span>
              </div>

              <div className="mt-2 grid grid-cols-4 gap-1">
                {PROGRESS_STEPS.map((step, idx) => {
                  const completed = activeStepIndex >= idx;
                  return (
                    <button
                      key={step.state}
                      type="button"
                      onClick={() => onUpdateOrderState(order.id, step.state)}
                      className="group text-left"
                      title={`Set order to ${formatFulfillmentLabel(step.state)}`}
                    >
                      <div
                        className={`h-1.5 w-full rounded-full transition-colors ${
                          isBlockedState && idx === 0
                            ? "bg-[var(--status-warning)]"
                            : completed
                            ? "bg-[var(--accent)]"
                            : "bg-[var(--border-hairline)] group-hover:bg-[var(--border-strong)]"
                        }`}
                      />
                      <span
                        className={`mt-1 block truncate text-[13px] transition-colors ${
                          completed
                            ? "font-semibold text-[var(--ink-primary)]"
                            : "text-[var(--ink-subtle)] group-hover:text-[var(--ink-secondary)]"
                        }`}
                      >
                        {step.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {isBlockedState && (
                <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[var(--status-warning)]/40 bg-[var(--bg-note)] px-2.5 py-2 text-[13px] font-medium text-[var(--status-warning)]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {order.fulfillmentState === "restocking"
                      ? "Waiting on priority supplier restock"
                      : "Flagged for manual fulfillment review"}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-3 text-[13px]">
              <div>
                <div className="text-[var(--ink-subtle)]">Total paid</div>
                <div className="mt-0.5 font-bold text-[var(--ink-primary)] tabular">
                  {formatCurrency(order.totalCents, order.currency)}
                </div>
              </div>
              <div>
                <div className="text-[var(--ink-subtle)]">Payment</div>
                <div className="mt-0.5 font-semibold capitalize text-[var(--ink-primary)]">
                  {order.paymentStatus}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="fulfillment-state-select"
                  className="block text-[13px] text-[var(--ink-subtle)]"
                >
                  State
                </label>
                <select
                  id="fulfillment-state-select"
                  value={order.fulfillmentState}
                  onChange={(e) =>
                    onUpdateOrderState(
                      order.id,
                      e.target.value as FulfillmentState
                    )
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 text-[13px] font-medium text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {(
                    [
                      "unclaimed",
                      "claimed",
                      "restocking",
                      "delivering",
                      "delivered",
                      "issue",
                    ] as const
                  ).map((st) => (
                    <option key={st} value={st}>
                      {formatFulfillmentLabel(st)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="stock-tier-select"
                  className="block text-[13px] text-[var(--ink-subtle)]"
                >
                  Stock tier
                </label>
                <select
                  id="stock-tier-select"
                  value={order.stockTier}
                  onChange={(e) =>
                    onUpdateStockTier(order.id, e.target.value as StockTier)
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 text-[13px] font-medium text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {(["normal", "partial", "priority", "empty"] as const).map(
                    (tier) => (
                      <option key={tier} value={tier}>
                        {formatStockTierLabel(tier)}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-3">
              <div className="flex items-center justify-between text-[13px] text-[var(--ink-subtle)]">
                <span>Line items</span>
                {order.assignedFulfiller && (
                  <span className="truncate font-medium text-[var(--ink-secondary)]">
                    {order.assignedFulfiller}
                  </span>
                )}
              </div>
              <ul className="mt-2 space-y-1.5">
                {order.items.map((item) => (
                  <li
                    key={item.sku}
                    className="flex items-center justify-between gap-2 text-[13px]"
                  >
                    <span className="truncate font-medium text-[var(--ink-primary)]">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="shrink-0 text-[var(--ink-secondary)] tabular">
                      {formatCurrency(
                        item.unitPriceCents * item.quantity,
                        order.currency
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onEscalateOwner}
              className="btn-chunky-secondary h-9 w-full rounded-xl text-[13px] font-bold"
            >
              Escalate order to store owner
            </button>
          </div>
        ) : (
          <p className="mt-2 text-[13px] text-[var(--ink-subtle)]">
            No linked order yet. Mentioning an order number like #4821 stitches
            it automatically.
          </p>
        )}
      </div>

      {/* Customer Identity Graph */}
      <div className="p-4">
        <h2 className="text-[14px] font-bold text-[var(--ink-primary)]">
          Customer identity
        </h2>
        <dl className="mt-3 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-subtle)]">Delivery handle</dt>
            <dd className="flex items-center gap-1.5 text-right">
              {editingHandle ? (
                <form
                  className="flex items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (handleInput.trim()) {
                      onUpdateCustomerHandle(customer.id, handleInput.trim());
                    }
                    setEditingHandle(false);
                  }}
                >
                  <input
                    autoFocus
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    className="h-7 w-28 rounded border border-[var(--accent)] bg-[var(--bg-canvas)] px-2 text-[13px] text-[var(--ink-primary)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-[13px] font-bold text-[var(--accent)]"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setHandleInput(customer.externalHandle || "");
                      setEditingHandle(true);
                    }}
                    className="font-bold text-[var(--accent)] hover:underline"
                    title="Click to edit handle"
                  >
                    {customer.externalHandle || "Add handle"}
                  </button>
                  {customer.externalHandle && (
                    <button
                      type="button"
                      onClick={() =>
                        copyValue("handle", customer.externalHandle || "")
                      }
                      className="text-[var(--ink-subtle)] transition-colors hover:text-[var(--ink-primary)]"
                      title="Copy handle"
                      aria-label="Copy delivery handle"
                    >
                      {copiedKey === "handle" ? (
                        <Check className="h-3.5 w-3.5 text-[var(--status-shopify)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </>
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-subtle)]">Email</dt>
            <dd className="truncate font-medium text-[var(--ink-primary)]">
              {customer.primaryEmail || "Not linked"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-subtle)]">Discord</dt>
            <dd className="truncate font-medium text-[var(--ink-primary)]">
              {customer.discordUsername || "Not linked"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-subtle)]">Lifetime value</dt>
            <dd className="font-bold text-[var(--ink-primary)] tabular">
              {formatCurrency(customer.lifetimeValueCents)} ({customer.orderCount}{" "}
              orders)
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--ink-subtle)]">Risk status</dt>
            <dd
              className={
                customer.riskFlag === "high_risk"
                  ? "font-bold text-[var(--status-danger)]"
                  : customer.riskFlag === "watch"
                  ? "font-bold text-[var(--status-warning)]"
                  : "font-semibold text-[var(--status-shopify)]"
              }
            >
              {customer.riskFlag === "high_risk"
                ? "High risk"
                : customer.riskFlag === "watch"
                ? "Watch closely"
                : "Clean"}
            </dd>
          </div>
        </dl>

        {/* Inline Editable Ops Notes */}
        <div className="mt-3.5 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-[var(--ink-subtle)]">Operator notes</span>
            {!editingNotes && (
              <button
                type="button"
                onClick={() => {
                  setNotesInput(customer.notes || "");
                  setEditingNotes(true);
                }}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Edit
              </button>
            )}
          </div>

          {editingNotes ? (
            <form
              className="mt-1.5 space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateCustomerNotes(customer.id, notesInput.trim());
                setEditingNotes(false);
              }}
            >
              <textarea
                autoFocus
                rows={3}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="w-full resize-none rounded-lg border border-[var(--accent)] bg-[var(--bg-canvas)] p-2 text-[13px] text-[var(--ink-primary)] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingNotes(false)}
                  className="text-[13px] text-[var(--ink-subtle)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-chunky-primary rounded-md px-2.5 py-1 text-[13px] font-bold"
                >
                  Save note
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
              {customer.notes || "No operator notes on this buyer yet."}
            </p>
          )}
        </div>
      </div>

      {/* Customer Ticket History */}
      <div className="p-4">
        <h2 className="text-[14px] font-bold text-[var(--ink-primary)]">
          Linked threads ({customerConversations.length})
        </h2>
        <div className="mt-2.5 space-y-1.5">
          {customerConversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => onSelectConversation(conv.id)}
              className={`pressable block w-full rounded-lg px-2.5 py-2 text-left text-[13px] ${
                conv.id === activeConversationId
                  ? "bg-[var(--bg-surface-2)] font-semibold text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <div className="truncate font-medium">{conv.subject}</div>
              <div className="mt-0.5 text-[var(--ink-subtle)] capitalize">
                {conv.status} · {conv.priority}
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
