import type {
  AiDraftResult,
  Channel,
  Conversation,
  Customer,
  DeskState,
  Message,
  Order,
  ShiftHandoff,
  Workspace,
} from "./types.ts";

export interface DraftInput {
  workspace: Workspace;
  conversation: Conversation;
  customer: Customer;
  order?: Order;
  messages: Message[];
}

function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

/**
 * Deterministic fact-grounded draft builder used when GEMINI_API_KEY is not set
 * (and as a safe fallback if an external LLM request fails).
 */
export function buildLocalGroundedDraft(input: DraftInput): AiDraftResult {
  const { conversation, customer, order, messages } = input;
  const firstName = customer.displayName.split(" ")[0] || "there";
  const latestInbound = [...messages]
    .reverse()
    .find((m) => m.direction === "inbound");
  const latestText = (latestInbound?.body || "").toLowerCase();
  const internalNotes = messages.filter((m) => m.direction === "internal");
  const lastNote = internalNotes[internalNotes.length - 1];

  const citedFacts: string[] = [];
  const suggestedChannel: Channel =
    latestInbound && latestInbound.channel !== "internal_note"
      ? latestInbound.channel
      : conversation.primaryChannel;

  if (conversation.channelsUsed.length > 1) {
    citedFacts.push(
      `Merged channels: ${conversation.channelsUsed
        .map((c) => c.replace("_", " "))
        .join(" + ")}`
    );
  }

  if (order) {
    citedFacts.push(
      `Order ${order.orderNumber}: ${order.paymentStatus}, ${order.fulfillmentState}`
    );
    citedFacts.push(
      `Items: ${order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}`
    );
    if (order.stockTier !== "normal") {
      citedFacts.push(`Stock tier: ${order.stockTier}`);
    }
  } else {
    citedFacts.push("No linked order on file yet");
  }

  if (customer.externalHandle) {
    citedFacts.push(`Verified handle: ${customer.externalHandle}`);
  }
  if (lastNote) {
    const snippet =
      lastNote.body.length > 56
        ? `${lastNote.body.slice(0, 56).trimEnd()}...`
        : lastNote.body;
    citedFacts.push(`Internal note: "${snippet}"`);
  }

  const multiChannelPrefix =
    conversation.channelsUsed.length > 1
      ? `Hey ${firstName}, I combined your messages across ${conversation.channelsUsed
          .map((c) => (c === "shopify_chat" ? "store chat" : c))
          .join(" and ")} into one thread so nothing gets missed. `
      : `Hey ${firstName}, thanks for reaching out. `;

  // Case 1: Wrong username / handle update
  if (latestText.includes("wrong") || latestText.includes("username") || latestText.includes("typo")) {
    const orderRef = order ? `order ${order.orderNumber}` : "your order";
    return {
      draft:
        `${multiChannelPrefix}No problem at all. I have updated the delivery note on ${orderRef}` +
        (customer.externalHandle
          ? ` and confirmed your handle as ${customer.externalHandle}. `
          : ". Please confirm the exact username you want us to deliver to so we can push it through immediately. ") +
        (order?.fulfillmentState === "unclaimed" || order?.fulfillmentState === "claimed"
          ? "Your items have not been delivered yet, so we will send the trade to your corrected account within the next 5 minutes."
          : "Let me double-check the delivery queue right now and keep you posted here."),
      citedFacts,
      suggestedChannel,
      suggestedAction: "Update buyer handle and mark claimed",
      source: "local-grounded",
    };
  }

  // Case 2: Chargeback / dispute / verification risk
  if (
    latestText.includes("chargeback") ||
    latestText.includes("dispute") ||
    latestText.includes("refund") ||
    order?.paymentStatus === "disputed"
  ) {
    return {
      draft:
        `${multiChannelPrefix}I am looking at order ${order?.orderNumber || ""} (${
          order ? formatMoney(order.totalCents, order.currency) : "on file"
        }) right now. ` +
        (order?.fulfillmentState === "delivered"
          ? `Our fulfillment log shows this order was completed for ${
              customer.externalHandle || "your account"
            }. If you did not see the delivery in your inventory, please reply here so I can share the timestamped trade confirmation and resolve this with you directly before any bank dispute.`
          : `Your payment is confirmed and your items are actively in our queue. I have flagged this as urgent for our lead fulfiller so we get this delivered or sorted out with you right away.`),
      citedFacts,
      suggestedChannel,
      suggestedAction: "Escalate to store owner and verify delivery log",
      source: "local-grounded",
    };
  }

  // Case 3: Restocking / priority stock delay
  if (order?.fulfillmentState === "restocking" || order?.stockTier === "empty") {
    const noteHint = lastNote
      ? ` Our restock team just updated us: ${lastNote.body}`
      : " Our restock team has your item in the priority replenishment tier right now.";
    return {
      draft:
        `${multiChannelPrefix}I checked order ${order.orderNumber} (${order.items
          .map((i) => `${i.name} x${i.quantity}`)
          .join(", ")}). Your payment of ${formatMoney(
          order.totalCents,
          order.currency
        )} is verified.${noteHint} As soon as stock lands, we will ping ${
          customer.externalHandle || "you"
        } directly here so you do not have to wait in line again.`,
      citedFacts,
      suggestedChannel,
      suggestedAction: "Keep tagged as restock and ping buyer once claimed",
      source: "local-grounded",
    };
  }

  // Case 4: Bulk / VIP inquiry or general order status
  if (latestText.includes("bulk") || latestText.includes("discount") || latestText.includes("bundle")) {
    return {
      draft:
        `${multiChannelPrefix}Great to see you back (we see ${customer.orderCount} previous orders on your account). ` +
        `Send over the exact item list and quantities you need, and I will check our current stock tiers and confirm bundle pricing with our lead within 10 minutes.`,
      citedFacts,
      suggestedChannel,
      suggestedAction: "Check bulk stock availability",
      source: "local-grounded",
    };
  }

  if (order) {
    return {
      draft:
        `${multiChannelPrefix}I just checked order ${order.orderNumber} (${order.items
          .map((i) => `${i.name} x${i.quantity}`)
          .join(", ")}). Payment status is ${order.paymentStatus} and current delivery state is ${
          order.fulfillmentState
        }` +
        (customer.externalHandle
          ? ` for handle ${customer.externalHandle}. `
          : ". ") +
        `Reply here if you need to adjust your delivery time or username and I will take care of it right away.`,
      citedFacts,
      suggestedChannel,
      suggestedAction: "Send live status update",
      source: "local-grounded",
    };
  }

  return {
    draft: `${multiChannelPrefix}Could you share your order number (for example #4821) and checkout email? Once I pull up your order, I will give you an exact delivery status right away.`,
    citedFacts,
    suggestedChannel,
    suggestedAction: "Request order number to stitch profile",
    source: "local-grounded",
  };
}

/**
 * Generates a grounded AI draft via Gemini API if GEMINI_API_KEY is configured,
 * otherwise uses the deterministic local grounded engine.
 */
export async function generateGroundedDraft(
  input: DraftInput
): Promise<AiDraftResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const fallback = buildLocalGroundedDraft(input);

  if (!apiKey) {
    return fallback;
  }

  const promptPayload = {
    storePolicies: input.workspace.storePoliciesMd,
    customer: {
      name: input.customer.displayName,
      handle: input.customer.externalHandle,
      orderCount: input.customer.orderCount,
      riskFlag: input.customer.riskFlag,
    },
    order: input.order
      ? {
          orderNumber: input.order.orderNumber,
          paymentStatus: input.order.paymentStatus,
          fulfillmentState: input.order.fulfillmentState,
          stockTier: input.order.stockTier,
          items: input.order.items,
          total: formatMoney(input.order.totalCents, input.order.currency),
        }
      : null,
    channelsUsed: input.conversation.channelsUsed,
    messages: input.messages.slice(-8).map((m) => ({
      channel: m.channel,
      direction: m.direction,
      sender: m.senderName,
      body: m.body,
    })),
  };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text:
                    "You are a concise, factual digital e-commerce support co-pilot. " +
                    "Draft a helpful reply strictly grounded in the JSON facts below. " +
                    "Never invent refunds, discounts, or ETAs not supported by the facts or policies. " +
                    "Do not use em-dashes. Return ONLY valid JSON with keys: draft (string), citedFacts (string[]), suggestedAction (string).\n\n" +
                    JSON.stringify(promptPayload),
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      }
    );

    if (!response.ok) {
      return fallback;
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return fallback;

    const parsed = JSON.parse(rawText);
    if (typeof parsed.draft !== "string" || !parsed.draft.trim()) {
      return fallback;
    }

    return {
      draft: parsed.draft.trim(),
      citedFacts:
        Array.isArray(parsed.citedFacts) && parsed.citedFacts.length > 0
          ? parsed.citedFacts.map(String)
          : fallback.citedFacts,
      suggestedChannel: fallback.suggestedChannel,
      suggestedAction:
        typeof parsed.suggestedAction === "string"
          ? parsed.suggestedAction
          : fallback.suggestedAction,
      source: "gemini",
    };
  } catch {
    return fallback;
  }
}

/**
 * Builds a structured Shift Handoff summary from the current DeskState.
 */
export function buildShiftHandoff(
  state: DeskState,
  shiftLabel: string,
  agentName = "John Kent"
): ShiftHandoff {
  const now = Date.now();
  const openConvs = state.conversations.filter((c) => c.status !== "resolved");
  const resolvedConvs = state.conversations.filter((c) => c.status === "resolved");
  const urgentConvs = openConvs.filter(
    (c) => c.priority === "urgent" || c.priority === "high"
  );

  const restockConvs = openConvs.filter((c) => {
    const order = state.orders.find((o) => o.id === c.linkedOrderId);
    return order?.fulfillmentState === "restocking" || order?.stockTier === "empty";
  });

  const slaAtRisk = openConvs.filter((c) => {
    if (c.firstRespondedAt) return false;
    return new Date(c.firstResponseDueAt).getTime() - now < 5 * 60 * 1000;
  });

  const lines: string[] = [
    `## Shift Handoff: ${shiftLabel}`,
    `Outgoing operator: ${agentName} | Workspace: ${state.workspace.name}`,
    "",
    "### Queue Snapshot",
    `- Open tickets: ${openConvs.length} (${urgentConvs.length} urgent/high priority)`,
    `- SLA at risk or breached: ${slaAtRisk.length}`,
    `- Restock blockers: ${restockConvs.length}`,
    `- Resolved this shift: ${resolvedConvs.length}`,
    "",
    "### Priority Escalations to Watch",
  ];

  if (urgentConvs.length === 0) {
    lines.push("- No urgent escalations open right now.");
  } else {
    for (const conv of urgentConvs) {
      const customer = state.customers.find((cu) => cu.id === conv.customerId);
      const order = state.orders.find((o) => o.id === conv.linkedOrderId);
      lines.push(
        `- ${order ? order.orderNumber : "No order"} (${customer?.displayName || "Buyer"}, ${
          conv.priority
        }): ${conv.subject} [${order ? order.fulfillmentState : conv.status}]`
      );
    }
  }

  lines.push("", "### Restock & Fulfillment Blockers");
  if (restockConvs.length === 0) {
    lines.push("- All active orders have available stock.");
  } else {
    for (const conv of restockConvs) {
      const order = state.orders.find((o) => o.id === conv.linkedOrderId);
      if (!order) continue;
      lines.push(
        `- ${order.orderNumber}: ${order.items
          .map((i) => `${i.name} x${i.quantity}`)
          .join(", ")} (tier: ${order.stockTier})`
      );
    }
  }

  return {
    id: `handoff-${Date.now()}`,
    shiftLabel,
    createdBy: agentName,
    createdAt: new Date().toISOString(),
    summaryMd: lines.join("\n"),
    metrics: {
      openCount: openConvs.length,
      urgentCount: urgentConvs.length,
      restockBlockers: restockConvs.length,
      slaAtRiskCount: slaAtRisk.length,
      resolvedThisShift: resolvedConvs.length,
    },
    postedToDiscord: false,
  };
}
