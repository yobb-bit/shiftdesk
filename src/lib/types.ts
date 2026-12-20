export type Channel = "discord" | "email" | "shopify_chat";
export type MessageChannel = Channel | "internal_note";
export type MessageDirection = "inbound" | "outbound" | "internal";

export type ConversationStatus = "open" | "pending" | "snoozed" | "resolved";
export type Priority = "low" | "normal" | "high" | "urgent";

export type PaymentStatus = "paid" | "pending" | "refunded" | "disputed";
export type FulfillmentState =
  | "unclaimed"
  | "claimed"
  | "restocking"
  | "delivering"
  | "delivered"
  | "issue";
export type StockTier = "priority" | "partial" | "empty" | "normal";
export type RiskFlag = "none" | "watch" | "high_risk";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  slaFirstResponseMins: number;
  storePoliciesMd: string;
  shopifyDomain: string;
  discordGuildName: string;
  handoffChannelName: string;
}

export interface Customer {
  id: string;
  displayName: string;
  primaryEmail?: string;
  discordUserId?: string;
  discordUsername?: string;
  externalHandle?: string;
  lifetimeValueCents: number;
  orderCount: number;
  riskFlag: RiskFlag;
  notes: string;
}

export interface OrderItem {
  sku: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Order {
  id: string;
  externalOrderId: string;
  orderNumber: string;
  customerId: string;
  paymentStatus: PaymentStatus;
  fulfillmentState: FulfillmentState;
  stockTier: StockTier;
  items: OrderItem[];
  totalCents: number;
  currency: string;
  assignedFulfiller?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  externalMessageId?: string;
  channel: MessageChannel;
  direction: MessageDirection;
  senderName: string;
  body: string;
  aiAssisted?: boolean;
  channelMeta?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  customerId: string;
  linkedOrderId?: string;
  subject: string;
  status: ConversationStatus;
  priority: Priority;
  primaryChannel: Channel;
  channelsUsed: Channel[];
  assignedAgent: string;
  tags: string[];
  firstResponseDueAt: string;
  firstRespondedAt?: string;
  lastMessageAt: string;
  createdAt: string;
  unread: boolean;
}

export interface Macro {
  id: string;
  shortcut: string;
  title: string;
  bodyTemplate: string;
  autoTags: string[];
  usageCount: number;
}

export interface ShiftHandoff {
  id: string;
  shiftLabel: string;
  createdBy: string;
  createdAt: string;
  summaryMd: string;
  metrics: {
    openCount: number;
    urgentCount: number;
    restockBlockers: number;
    slaAtRiskCount: number;
    resolvedThisShift: number;
  };
  postedToDiscord: boolean;
}

export interface AiDraftResult {
  draft: string;
  citedFacts: string[];
  suggestedChannel: Channel;
  suggestedAction?: string;
  source: "gemini" | "local-grounded";
}

export interface InboundEvent {
  externalMessageId: string;
  channel: Channel;
  channelMeta?: string;
  senderName: string;
  email?: string;
  discordUserId?: string;
  discordUsername?: string;
  externalHandle?: string;
  subject?: string;
  body: string;
  createdAt?: string;
}

export interface DeskState {
  workspace: Workspace;
  customers: Customer[];
  orders: Order[];
  conversations: Conversation[];
  messages: Message[];
  macros: Macro[];
  handoffs: ShiftHandoff[];
}
