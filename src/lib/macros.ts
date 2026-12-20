import type { Customer, Macro, Order } from "./types.ts";

export interface MacroContext {
  customer?: Customer;
  order?: Order;
  agentName?: string;
}

const FULFILLMENT_LABELS: Record<Order["fulfillmentState"], string> = {
  unclaimed: "queued for fulfillment",
  claimed: "claimed by a fulfiller",
  restocking: "currently restocking (priority queue)",
  delivering: "in live delivery",
  delivered: "marked delivered",
  issue: "under manual review",
};

/**
 * Interpolates {{variables}} inside a macro template using verified customer/order state.
 */
export function renderMacroTemplate(
  template: string,
  ctx: MacroContext
): string {
  const firstName = ctx.customer?.displayName.split(" ")[0] || "there";
  const orderNumber = ctx.order?.orderNumber || "your order";
  const handle = ctx.customer?.externalHandle || "your account handle";
  const fulfillmentStatus = ctx.order
    ? FULFILLMENT_LABELS[ctx.order.fulfillmentState]
    : "being checked";
  const itemSummary =
    ctx.order && ctx.order.items.length > 0
      ? ctx.order.items.map((item) => `${item.name} (x${item.quantity})`).join(", ")
      : "your items";
  const eta =
    ctx.order?.fulfillmentState === "restocking"
      ? "5 to 10 minutes"
      : ctx.order?.fulfillmentState === "claimed"
      ? "under 5 minutes"
      : "shortly";
  const agentName = ctx.agentName || "Support";

  const replacements: Record<string, string> = {
    customer_name: firstName,
    order_number: orderNumber,
    handle,
    fulfillment_status: fulfillmentStatus,
    item_summary: itemSummary,
    eta,
    agent_name: agentName,
  };

  return template.replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (full, key: string) => {
    const normalized = key.toLowerCase();
    return normalized in replacements ? replacements[normalized] : full;
  });
}

export function filterMacros(macros: Macro[], query: string): Macro[] {
  const clean = query.trim().toLowerCase();
  if (!clean || clean === "/") return macros;
  const term = clean.startsWith("/") ? clean.slice(1) : clean;
  return macros.filter(
    (m) =>
      m.shortcut.toLowerCase().includes(term) ||
      m.title.toLowerCase().includes(term)
  );
}
