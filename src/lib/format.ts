import type { Channel, FulfillmentState, StockTier } from "./types.ts";

export function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function formatRelativeTime(iso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function formatClockTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso));
}

export interface SlaDisplay {
  label: string;
  state: "met" | "healthy" | "warning" | "breached";
}

export function computeSlaDisplay(
  dueAtIso: string,
  respondedAtIso: string | undefined,
  status: string,
  nowMs: number
): SlaDisplay {
  if (status === "resolved") {
    return { label: "Resolved", state: "met" };
  }
  if (respondedAtIso) {
    return { label: "SLA met", state: "met" };
  }
  const diffSec = Math.floor((new Date(dueAtIso).getTime() - nowMs) / 1000);
  if (diffSec <= 0) {
    const overMins = Math.max(1, Math.ceil(Math.abs(diffSec) / 60));
    return { label: `Overdue ${overMins}m`, state: "breached" };
  }
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  const padded = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return {
    label: padded,
    state: diffSec < 5 * 60 ? "warning" : "healthy",
  };
}

export function formatChannelName(channel: Channel | "internal_note"): string {
  switch (channel) {
    case "discord":
      return "Discord";
    case "email":
      return "Email";
    case "shopify_chat":
      return "Shopify Chat";
    case "internal_note":
      return "Internal note";
  }
}

export function formatFulfillmentLabel(state: FulfillmentState): string {
  const map: Record<FulfillmentState, string> = {
    unclaimed: "Unclaimed",
    claimed: "Claimed",
    restocking: "Restocking",
    delivering: "Delivering",
    delivered: "Delivered",
    issue: "Needs review",
  };
  return map[state];
}

export function formatStockTierLabel(tier: StockTier): string {
  const map: Record<StockTier, string> = {
    normal: "Healthy stock",
    partial: "Partial stock",
    priority: "Priority restock",
    empty: "Out of stock",
  };
  return map[tier];
}
