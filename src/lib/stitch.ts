import type {
  Conversation,
  Customer,
  DeskState,
  InboundEvent,
  Message,
  Order,
  Priority,
} from "./types.ts";

/**
 * Extracts an order number reference like #4821 or order 4821 from message text.
 */
export function extractOrderNumber(text: string): string | null {
  const hashMatch = text.match(/#(\d{3,7})\b/);
  if (hashMatch) return `#${hashMatch[1]}`;

  const wordMatch = text.match(/\border\s*(?:id|no|num|#)?\s*[:#-]?\s*(\d{3,7})\b/i);
  if (wordMatch) return `#${wordMatch[1]}`;

  return null;
}

function inferPriority(body: string, order?: Order): Priority {
  const lower = body.toLowerCase();
  if (
    lower.includes("chargeback") ||
    lower.includes("dispute") ||
    lower.includes("scam") ||
    order?.paymentStatus === "disputed" ||
    order?.stockTier === "empty"
  ) {
    return "urgent";
  }
  if (
    lower.includes("still waiting") ||
    lower.includes("wrong username") ||
    lower.includes("missing") ||
    order?.fulfillmentState === "restocking"
  ) {
    return "high";
  }
  return "normal";
}

export interface StitchResult {
  state: DeskState;
  conversationId: string;
  messageId: string;
  deduplicated: boolean;
  stitchedIntoExisting: boolean;
}

/**
 * Pure, idempotent cross-channel identity stitcher.
 * 1. Deduplicates on externalMessageId.
 * 2. Extracts order references (#4821) and matches existing customers by email, Discord ID, or linked order.
 * 3. Merges into an existing non-resolved conversation for the same customer/order, or opens a new one.
 */
export function ingestInboundEvent(
  state: DeskState,
  event: InboundEvent
): StitchResult {
  const existingMessage = state.messages.find(
    (m) => m.externalMessageId && m.externalMessageId === event.externalMessageId
  );
  if (existingMessage) {
    return {
      state,
      conversationId: existingMessage.conversationId,
      messageId: existingMessage.id,
      deduplicated: true,
      stitchedIntoExisting: true,
    };
  }

  const nowIso = event.createdAt || new Date().toISOString();
  const combinedText = `${event.subject || ""} ${event.body}`;
  const detectedOrderNumber = extractOrderNumber(combinedText);

  let matchedOrder: Order | undefined;
  if (detectedOrderNumber) {
    matchedOrder = state.orders.find(
      (o) => o.orderNumber.toLowerCase() === detectedOrderNumber.toLowerCase()
    );
  }

  let matchedCustomer: Customer | undefined;
  if (event.email) {
    matchedCustomer = state.customers.find(
      (c) => c.primaryEmail?.toLowerCase() === event.email?.toLowerCase()
    );
  }
  if (!matchedCustomer && event.discordUserId) {
    matchedCustomer = state.customers.find(
      (c) => c.discordUserId === event.discordUserId
    );
  }
  if (!matchedCustomer && matchedOrder) {
    matchedCustomer = state.customers.find(
      (c) => c.id === matchedOrder?.customerId
    );
  }

  const customers = [...state.customers];
  if (!matchedCustomer) {
    const newCustomer: Customer = {
      id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      displayName: event.senderName,
      primaryEmail: event.email,
      discordUserId: event.discordUserId,
      discordUsername: event.discordUsername,
      externalHandle: event.externalHandle,
      lifetimeValueCents: matchedOrder?.totalCents || 0,
      orderCount: matchedOrder ? 1 : 0,
      riskFlag: "none",
      notes: "",
    };
    customers.push(newCustomer);
    matchedCustomer = newCustomer;
  } else {
    // Enrich customer identity across channels
    const idx = customers.findIndex((c) => c.id === matchedCustomer?.id);
    if (idx !== -1) {
      const updated: Customer = {
        ...customers[idx],
        primaryEmail: customers[idx].primaryEmail || event.email,
        discordUserId: customers[idx].discordUserId || event.discordUserId,
        discordUsername: customers[idx].discordUsername || event.discordUsername,
        externalHandle: customers[idx].externalHandle || event.externalHandle,
      };
      customers[idx] = updated;
      matchedCustomer = updated;
    }
  }

  if (!matchedOrder && matchedCustomer) {
    matchedOrder = state.orders.find((o) => o.customerId === matchedCustomer?.id);
  }

  const existingConversation = state.conversations.find(
    (conv) =>
      conv.status !== "resolved" &&
      (conv.customerId === matchedCustomer?.id ||
        (matchedOrder && conv.linkedOrderId === matchedOrder.id))
  );

  const conversations = [...state.conversations];
  const priority = inferPriority(event.body, matchedOrder);

  let targetConversation: Conversation;
  let stitchedIntoExisting = false;

  if (existingConversation) {
    stitchedIntoExisting = true;
    const channelsUsed = existingConversation.channelsUsed.includes(event.channel)
      ? existingConversation.channelsUsed
      : [...existingConversation.channelsUsed, event.channel];

    const priorityRank: Record<Priority, number> = {
      low: 0,
      normal: 1,
      high: 2,
      urgent: 3,
    };
    const nextPriority =
      priorityRank[priority] > priorityRank[existingConversation.priority]
        ? priority
        : existingConversation.priority;

    targetConversation = {
      ...existingConversation,
      linkedOrderId: existingConversation.linkedOrderId || matchedOrder?.id,
      channelsUsed,
      priority: nextPriority,
      lastMessageAt: nowIso,
      unread: true,
    };

    const cIdx = conversations.findIndex((c) => c.id === existingConversation.id);
    conversations[cIdx] = targetConversation;
  } else {
    const dueMs =
      new Date(nowIso).getTime() +
      state.workspace.slaFirstResponseMins * 60 * 1000;
    const tags: string[] = [];
    if (matchedOrder?.fulfillmentState === "restocking") tags.push("restock");
    if (priority === "urgent") tags.push("sla-priority");

    targetConversation = {
      id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      customerId: matchedCustomer.id,
      linkedOrderId: matchedOrder?.id,
      subject:
        event.subject ||
        (matchedOrder
          ? `Order ${matchedOrder.orderNumber} inquiry`
          : `${event.senderName} support request`),
      status: "open",
      priority,
      primaryChannel: event.channel,
      channelsUsed: [event.channel],
      assignedAgent: "Unassigned",
      tags,
      firstResponseDueAt: new Date(dueMs).toISOString(),
      lastMessageAt: nowIso,
      createdAt: nowIso,
      unread: true,
    };
    conversations.unshift(targetConversation);
  }

  const newMessage: Message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conversationId: targetConversation.id,
    externalMessageId: event.externalMessageId,
    channel: event.channel,
    direction: "inbound",
    senderName: event.senderName,
    body: event.body,
    channelMeta: event.channelMeta,
    createdAt: nowIso,
  };

  return {
    state: {
      ...state,
      customers,
      conversations,
      messages: [...state.messages, newMessage],
    },
    conversationId: targetConversation.id,
    messageId: newMessage.id,
    deduplicated: false,
    stitchedIntoExisting,
  };
}
