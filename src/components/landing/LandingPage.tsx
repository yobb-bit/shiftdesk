"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ShiftDeskEmblem } from "@/components/ShiftDeskLogo";
import {
  ThemePillToggle,
  useShiftDeskTheme,
} from "@/components/ThemeControl";
import {
  DiscordIcon,
  EbayIcon,
  GmailIcon,
  ShopifyIcon,
} from "./PlatformIcons";
import { SystemDiagram, type SystemDiagramId } from "./SystemDiagrams";

type ProofTabId = "router" | "comparison";
type MacroId = "restock" | "status" | "proof";
type PlanId = "usage" | "unlimited";
type PreviewTicketId = "4821" | "4824" | "4809";

interface PreviewTicket {
  id: PreviewTicketId;
  orderNumber: string;
  customer: string;
  avatarUrl: string;
  handle: string;
  time: string;
  sla: string;
  slaUrgent?: boolean;
  channels: ("discord" | "gmail" | "shopify" | "ebay")[];
  channelLine: string;
  previewSnippet: string;
  inboundA: {
    platform: "discord" | "gmail" | "shopify" | "ebay";
    label: string;
    text: string;
  };
  inboundB: {
    platform: "discord" | "gmail" | "shopify" | "ebay";
    label: string;
    text: string;
  };
  aiCommand: string;
  aiReply: string;
  deliveredTo: string;
  totalPaid: string;
  itemName: string;
  stage: string;
  stageDot: string;
}

const PREVIEW_TICKETS: PreviewTicket[] = [
  {
    id: "4821",
    orderNumber: "#4821",
    customer: "Walter White",
    avatarUrl: "/avatars/alex.jpg",
    handle: "@walter_w99",
    time: "9:18 AM",
    sla: "02:14",
    channels: ["discord", "gmail", "shopify"],
    channelLine: "Discord & Gmail",
    previewSnippet: "Opened a ticket here too for #4821...",
    inboundA: {
      platform: "gmail",
      label: "via Gmail · 9:12 AM",
      text: "Paid $64 for #4821 about 10 mins ago, waiting on my claim link.",
    },
    inboundB: {
      platform: "discord",
      label: "via Discord #ticket-904 · 9:18 AM",
      text: "Opened a ticket here too for #4821. Roblox handle is @walter_w99.",
    },
    aiCommand: "/restock",
    aiReply:
      "Hey Walter, merged your Gmail and Discord messages. Order #4821 ($64.00) is paid and @walter_w99 is next in priority restock (~5m ETA).",
    deliveredTo: "Delivered to Discord & Gmail",
    totalPaid: "$64.00 Paid",
    itemName: "Chroma Vault Bundle",
    stage: "Priority restock",
    stageDot: "bg-[#FF9500]",
  },
  {
    id: "4824",
    orderNumber: "#4824",
    customer: "Kimberly Wexler",
    avatarUrl: "/avatars/sarah.jpg",
    handle: "@kim_wexler98",
    time: "9:27 AM",
    sla: "06:10",
    channels: ["shopify", "discord"],
    channelLine: "Shopify Chat & Discord",
    previewSnippet: "Just confirming @kim_wexler98 before...",
    inboundA: {
      platform: "shopify",
      label: "via Shopify Chat · 9:25 AM",
      text: "I made a typo in my checkout username on #4824. Please use @kim_wexler98.",
    },
    inboundB: {
      platform: "discord",
      label: "via Discord #ticket-908 · 9:27 AM",
      text: "Just confirming @kim_wexler98 before you send my pass!",
    },
    aiCommand: "/status",
    aiReply:
      "Updated order #4824 to @kim_wexler98 before dispatch. Your Mythic Season Pass is queued and goes out in under 5 minutes.",
    deliveredTo: "Delivered to Shopify & Discord",
    totalPaid: "$49.00 Paid",
    itemName: "Mythic Season Pass",
    stage: "Queued for trade",
    stageDot: "bg-[#34C759]",
  },
  {
    id: "4809",
    orderNumber: "#4809",
    customer: "Jimmy McGill",
    avatarUrl: "/avatars/devon.jpg",
    handle: "@jimmy_mcgill7",
    time: "9:09 AM",
    sla: "Overdue",
    slaUrgent: true,
    channels: ["ebay", "gmail"],
    channelLine: "eBay & Gmail",
    previewSnippet: "Can you check which username...",
    inboundA: {
      platform: "ebay",
      label: "via eBay Messages · 9:04 AM",
      text: "Order #4809 shows delivered on eBay but I do not see it in my account yet.",
    },
    inboundB: {
      platform: "gmail",
      label: "via Gmail · 9:09 AM",
      text: "Can you check which username received trade #4809?",
    },
    aiCommand: "/proof",
    aiReply:
      "Hi Jimmy, our delivery ledger shows #4809 completed at 9:42 PM ET for @jimmy_mcgill7 (Proof #TR-9942). Confirm you are signed into that exact account.",
    deliveredTo: "Delivered to eBay & Gmail",
    totalPaid: "$82.00 Paid",
    itemName: "Titan Collector Pack",
    stage: "Delivered · Proof logged",
    stageDot: "bg-[#007AFF]",
  },
];

interface CapabilityItem {
  id: SystemDiagramId;
  index: string;
  name: string;
  tagline: string;
  impact: string;
  metric: string;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: "stitch",
    index: "01",
    name: "Cross-channel stitching",
    tagline: "4 platforms, 1 thread",
    impact:
      "Auto-merges Discord, Gmail, Shopify, and eBay messages for the same order into one chronological timeline.",
    metric: "1 thread replaces 4 open tabs",
  },
  {
    id: "reply",
    index: "02",
    name: "One reply, any platform",
    tagline: "AI drafts & /macros",
    impact:
      "Drafts grounded replies from live order status and formats /restock, /status, or /proof for the buyer's channel.",
    metric: "First reply cut from 14m to 02:14",
  },
  {
    id: "handoff",
    index: "03",
    name: "Clean shift handoffs",
    tagline: "1-click team briefs",
    impact:
      "Posts a structured shift brief to #ops-handoff so the incoming timezone operator starts with full context.",
    metric: "Zero dropped escalations across shifts",
  },
];

const MACRO_PROOFS: Record<
  MacroId,
  {
    command: string;
    bubble: string;
    discordOut: string;
    gmailOut: string;
    shopifyOut: string;
    ebayOut: string;
  }
> = {
  restock: {
    command: "/restock",
    bubble:
      "Hey Walter, #4821 is paid and @walter_w99 is next in priority restock (~5m).",
    discordOut: "Hey @walter_w99, #4821 is next in priority restock (~5m).",
    gmailOut: "Order #4821 is paid; @walter_w99 is queued (~5m restock).",
    shopifyOut: "#4821 paid. @walter_w99 is locked in (~5m ETA).",
    ebayOut: "Thanks Walter, order #4821 is paid and queued for dispatch (~5m).",
  },
  status: {
    command: "/status",
    bubble:
      "Hi Walter, your Chroma Vault Bundle (#4821) is in Priority Restock for @walter_w99.",
    discordOut: "#4821 Chroma Vault Bundle is in Priority Restock.",
    gmailOut: "Subject: Order #4821 status, Priority Restock active.",
    shopifyOut: "#4821 Chroma Vault Bundle queued (~5m ETA).",
    ebayOut: "Update on #4821: Chroma Vault Bundle is in priority restock.",
  },
  proof: {
    command: "/proof",
    bubble:
      "Order #4821 delivered to @walter_w99 at 9:42 PM ET (Proof #TR-9942).",
    discordOut: "Delivered #4821 to @walter_w99 at 9:42 PM ET (#TR-9942).",
    gmailOut: "Delivery verified for #4821 at 9:42 PM ET (Proof #TR-9942).",
    shopifyOut: "#4821 completed at 9:42 PM ET (Proof #TR-9942).",
    ebayOut: "Confirmed delivered to @walter_w99 at 9:42 PM ET (#TR-9942).",
  },
};

const BEFORE_METRICS = [
  { metric: "4 tabs", label: "Disconnected inbox windows" },
  { metric: "14m 20s", label: "Average first response" },
  { metric: "Manual", label: "Copy-paste order lookup" },
  { metric: "Blind", label: "Missed shift handoff context" },
];

const AFTER_METRICS = [
  { metric: "1 inbox", label: "Auto-stitched by order #4821" },
  { metric: "02:14", label: "Average first response" },
  { metric: "1-click", label: "Grounded AI & /macros" },
  { metric: "Auto", label: "#ops-handoff shift brief" },
];

const PLANS: Record<
  PlanId,
  {
    id: PlanId;
    label: string;
    selectValue: string;
    regularPrice: string;
    price: string;
    unit: string;
    summary: string;
    cta: string;
    features: string[];
  }
> = {
  usage: {
    id: "usage",
    label: "Pay per 100 tickets",
    selectValue: "Pay per 100 tickets ($19.99)",
    regularPrice: "$30",
    price: "$19.99",
    unit: "per 100 tickets",
    summary:
      "Paid usage billing from ticket one. Zero monthly retainer ($0.20 per resolved ticket pack).",
    cta: "Select $19.99 / 100 pack",
    features: [
      "Unified Discord, Gmail, Shopify Chat, and eBay stitching",
      "Fact-grounded AI reply drafts and live /macros",
      "Private workspace deployment with custom webhook setup",
      "One-click #ops-handoff shift summaries for your team",
      "Multi-operator queue routing with live SLA timers",
    ],
  },
  unlimited: {
    id: "unlimited",
    label: "One-time unlimited license",
    selectValue: "One-time unlimited license ($68.67)",
    regularPrice: "$149",
    price: "$68.67",
    unit: "one-time payment",
    summary:
      "Unlimited tickets forever. Zero per-ticket fees, zero monthly bills, unlimited team seats.",
    cta: "Unlock unlimited for $68.67",
    features: [
      "Unlimited resolved tickets forever across all 4 platforms",
      "Unlimited store connections and operator seats",
      "Done-for-you Discord bot, Gmail, Shopify, and eBay setup",
      "Priority 1-on-1 Discord support and custom /macro packs",
      "All future ShiftDesk feature updates included at no extra cost",
    ],
  },
};

function renderPlatformIcon(
  platform: "discord" | "gmail" | "shopify" | "ebay",
  className = "h-5 w-5"
) {
  switch (platform) {
    case "discord":
      return <DiscordIcon className={className} />;
    case "gmail":
      return <GmailIcon className={className} />;
    case "shopify":
      return <ShopifyIcon className={className} />;
    case "ebay":
      return <EbayIcon className={className} />;
  }
}

export function LandingPage() {
  const { theme, setExplicitTheme } = useShiftDeskTheme();
  const [previewTicketId, setPreviewTicketId] =
    useState<PreviewTicketId>("4821");
  const [activeCapId, setActiveCapId] = useState<SystemDiagramId>("stitch");
  const [proofTab, setProofTab] = useState<ProofTabId>("router");
  const [macroId, setMacroId] = useState<MacroId>("restock");
  const [dispatchedMacro, setDispatchedMacro] = useState<MacroId | null>(null);
  const [activePlan, setActivePlan] = useState<PlanId>("unlimited");

  // Paid onboarding form state
  const [storeName, setStoreName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [discordHandle, setDiscordHandle] = useState("");
  const [selectedPlanLabel, setSelectedPlanLabel] = useState(
    PLANS.unlimited.selectValue
  );
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const activeTicket =
    PREVIEW_TICKETS.find((t) => t.id === previewTicketId) ?? PREVIEW_TICKETS[0];
  const activeCap =
    CAPABILITIES.find((item) => item.id === activeCapId) ?? CAPABILITIES[0];
  const activeMacro = MACRO_PROOFS[macroId];
  const isDispatched = dispatchedMacro === macroId;

  const platformOutputs = [
    {
      id: "discord",
      name: "Discord",
      channel: "#ticket-904",
      text: activeMacro.discordOut,
      nameColor: "text-[#8FA0FF]",
      Icon: DiscordIcon,
    },
    {
      id: "gmail",
      name: "Gmail",
      channel: "Buyer thread",
      text: activeMacro.gmailOut,
      nameColor: "text-[#FFE103]",
      Icon: GmailIcon,
    },
    {
      id: "shopify",
      name: "Shopify",
      channel: "Live chat",
      text: activeMacro.shopifyOut,
      nameColor: "text-[#C6F432]",
      Icon: ShopifyIcon,
    },
    {
      id: "ebay",
      name: "eBay",
      channel: "Order message",
      text: activeMacro.ebayOut,
      nameColor: "text-[#18C8E6]",
      Icon: EbayIcon,
    },
  ];

  function handleChoosePlan(planId: PlanId) {
    setActivePlan(planId);
    setSelectedPlanLabel(PLANS[planId].selectValue);
    const el = document.getElementById("get-access");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function handleOnboardingSubmit(e: FormEvent) {
    e.preventDefault();
    setFormFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          email: workEmail,
          discordHandle,
          plan: selectedPlanLabel,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFormFeedback({
          type: "error",
          text: data.error || "Could not submit your request. Check your details.",
        });
      } else {
        setFormFeedback({
          type: "ok",
          text: data.message || "Request received. We will follow up within 24 hours.",
        });
        setStoreName("");
        setWorkEmail("");
        setDiscordHandle("");
      }
    } catch {
      setFormFeedback({
        type: "error",
        text: "Network error submitting request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* ====================================================================
          TOP SAAS LANDING NAVBAR
         ==================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[74px] max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="font-display inline-flex items-center gap-2.5 text-[1.45rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--ink-primary)] no-underline"
          >
            <ShiftDeskEmblem size={26} />
            <span>ShiftDesk</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 text-[0.9375rem] font-medium text-[var(--ink-secondary)] md:flex"
          >
            <a
              href="#work"
              className="text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              How it works
            </a>
            <a
              href="#visibility"
              className="text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              Platform proof
            </a>
            <a
              href="#pricing"
              className="text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink-primary)]"
            >
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden w-[144px] sm:block">
              <ThemePillToggle theme={theme} onSelect={setExplicitTheme} />
            </div>
            <Link
              href="/desk"
              className="hidden text-[0.875rem] font-bold text-[var(--ink-primary)] no-underline hover:text-[#D7552C] lg:inline"
            >
              Sign in
            </Link>
            <a
              href="#get-access"
              className="btn-vermilion px-4 py-2 text-[0.875rem]"
            >
              <span>Get ShiftDesk</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ====================================================================
            1. LAYOUT B — MONUMENTAL CENTERED HERO OVER WIDE 3-PANE APP WINDOW
           ==================================================================== */}
        <section className="border-b border-[var(--border-hairline)]">
          <div className="mx-auto max-w-[1180px] px-5 pt-14 sm:px-8 lg:pt-20">
            {/* Centered Monumental Type Stack */}
            <div className="mx-auto max-w-[780px] text-center">
              <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.5rem)] font-extrabold leading-[1.01] tracking-[-0.04em] text-[var(--ink-primary)]">
                Every buyer message, one fast inbox.
              </h1>
              <p className="mx-auto mt-5 max-w-[54ch] text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)]">
                Unify Discord tickets, Gmail threads, Shopify Chat, and eBay
                messages into one paid support desk with grounded AI replies and
                clean shift handoffs.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#get-access"
                  className="btn-vermilion px-6 py-3.5 text-[1rem]"
                >
                  <span>Get ShiftDesk</span>
                  <span aria-hidden="true">→</span>
                </a>
                <a
                  href="#pricing"
                  className="inline-flex items-center justify-center border-2 border-[var(--ink-primary)] bg-[var(--bg-surface)] px-6 py-3.5 text-[1rem] font-bold text-[var(--ink-primary)] no-underline shadow-[4px_4px_0_var(--border-ink)] transition-transform hover:-translate-x-px hover:-translate-y-px"
                >
                  From $19.99 · See pricing
                </a>
              </div>
            </div>

            {/* Wide Authentic Apple Messages-Style 3-Pane ShiftDesk Product Window */}
            <div
              className={`mx-auto mt-12 max-w-[1060px] overflow-hidden rounded-t-[20px] border-x border-t shadow-[0_24px_64px_rgba(22,19,15,0.14)] ${
                theme === "dark"
                  ? "border-[#38383A] bg-[#000000] text-[#FFFFFF]"
                  : "border-[#D1D1D6] bg-[#FFFFFF] text-[#1C1C1E]"
              }`}
            >
              {/* Authentic macOS Window Top Bar */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 ${
                  theme === "dark"
                    ? "border-[#2C2C2E] bg-[#1C1C1E]"
                    : "border-[#E5E5EA] bg-[#F5F5F7]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-2" aria-hidden="true">
                    <span className="h-3 w-3 rounded-full bg-[#FF5F57] ring-1 ring-black/10" />
                    <span className="h-3 w-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/10" />
                    <span className="h-3 w-3 rounded-full bg-[#28C840] ring-1 ring-black/10" />
                  </div>
                  <span
                    className={`ml-2 text-[0.875rem] font-semibold tracking-[-0.01em] ${
                      theme === "dark" ? "text-[#F5F5F7]" : "text-[#1C1C1E]"
                    }`}
                  >
                    ShiftDesk Messages
                  </span>
                </div>

                {/* Official 4-Platform App Strip */}
                <div className="flex items-center gap-2">
                  <span
                    className={`hidden text-[0.75rem] font-medium sm:inline ${
                      theme === "dark" ? "text-[#98989D]" : "text-[#8E8E93]"
                    }`}
                  >
                    Synced apps
                  </span>
                  <DiscordIcon className="h-6 w-6 rounded-md shadow-xs" />
                  <GmailIcon className="h-6 w-6 rounded-md shadow-xs ring-1 ring-black/5" />
                  <ShopifyIcon className="h-6 w-6 rounded-md shadow-xs ring-1 ring-black/5" />
                  <EbayIcon className="h-6 w-6 rounded-md shadow-xs ring-1 ring-black/5" />
                </div>
              </div>

              {/* 3-Pane iPhone / macOS Messages Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Pane 1: Apple Messages Conversation List (3 cols) */}
                <div
                  className={`border-b p-3 lg:col-span-3 lg:border-b-0 lg:border-r ${
                    theme === "dark"
                      ? "border-[#2C2C2E] bg-[#1C1C1E]"
                      : "border-[#E5E5EA] bg-[#F5F5F7]"
                  }`}
                >
                  {/* iOS Search Pill */}
                  <div
                    className={`mb-3 flex items-center justify-between rounded-lg px-3 py-1.5 text-[0.8125rem] ${
                      theme === "dark"
                        ? "bg-[#2C2C2E] text-[#98989D]"
                        : "bg-[#E5E5EA]/75 text-[#8E8E93]"
                    }`}
                  >
                    <span>Search orders...</span>
                    <span className="tabular text-[0.75rem] font-medium">
                      3 open
                    </span>
                  </div>

                  <div className="space-y-1">
                    {PREVIEW_TICKETS.map((ticket) => {
                      const selected = ticket.id === activeTicket.id;
                      return (
                        <button
                          key={ticket.id}
                          type="button"
                          onClick={() => setPreviewTicketId(ticket.id)}
                          className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2.5 text-left transition-colors ${
                            selected
                              ? theme === "dark"
                                ? "bg-[#0A84FF] text-[#FFFFFF]"
                                : "bg-[#007AFF] text-[#FFFFFF]"
                              : theme === "dark"
                                ? "bg-transparent text-[#FFFFFF] hover:bg-[#2C2C2E]"
                                : "bg-transparent text-[#1C1C1E] hover:bg-[#E5E5EA]/65"
                          }`}
                        >
                          <img
                            src={ticket.avatarUrl}
                            alt={ticket.customer}
                            width={36}
                            height={36}
                            className={`mt-0.5 h-9 w-9 shrink-0 rounded-full object-cover ${
                              selected
                                ? "ring-2 ring-white/60"
                                : "ring-1 ring-black/10"
                            }`}
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="truncate text-[0.875rem] font-semibold leading-tight">
                                {ticket.customer}
                              </span>
                              <span
                                className={`tabular shrink-0 text-[0.75rem] ${
                                  selected
                                    ? "text-white/85"
                                    : ticket.slaUrgent
                                      ? "font-semibold text-[#FF3B30]"
                                      : theme === "dark"
                                        ? "text-[#98989D]"
                                        : "text-[#8E8E93]"
                                }`}
                              >
                                {ticket.time}
                              </span>
                            </div>

                            <p
                              className={`mt-0.5 truncate text-[0.75rem] leading-snug ${
                                selected
                                  ? "text-white/90"
                                  : theme === "dark"
                                    ? "text-[#98989D]"
                                    : "text-[#6E6E73]"
                              }`}
                            >
                              {ticket.previewSnippet}
                            </p>

                            <div className="mt-1.5 flex items-center justify-between gap-1">
                              <span
                                className={`tabular text-[0.7rem] font-semibold ${
                                  selected
                                    ? "text-white/80"
                                    : theme === "dark"
                                      ? "text-[#98989D]"
                                      : "text-[#8E8E93]"
                                }`}
                              >
                                {ticket.orderNumber}
                              </span>
                              <div className="flex shrink-0 items-center gap-1">
                                {ticket.channels.map((ch) => (
                                  <span key={ch}>
                                    {renderPlatformIcon(
                                      ch,
                                      "h-4 w-4 rounded-sm"
                                    )}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pane 2: iPhone iMessage Chat Canvas (6 cols) */}
                <div
                  className={`flex flex-col justify-between border-b lg:col-span-6 lg:border-b-0 lg:border-r ${
                    theme === "dark"
                      ? "border-[#2C2C2E] bg-[#000000]"
                      : "border-[#E5E5EA] bg-[#FFFFFF]"
                  }`}
                >
                  {/* Contact Header Bar */}
                  <div
                    className={`flex items-center justify-between gap-3 border-b px-5 py-3 ${
                      theme === "dark"
                        ? "border-[#2C2C2E] bg-[#1C1C1E]/60"
                        : "border-[#E5E5EA] bg-[#F5F5F7]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={activeTicket.avatarUrl}
                        alt={activeTicket.customer}
                        width={34}
                        height={34}
                        className="h-[34px] w-[34px] shrink-0 rounded-full object-cover ring-1 ring-black/10"
                      />
                      <div>
                        <div className="text-[0.9375rem] font-semibold leading-tight">
                          {activeTicket.customer}
                        </div>
                        <div
                          className={`text-[0.75rem] ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          Order {activeTicket.orderNumber} ·{" "}
                          {activeTicket.channelLine}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`tabular rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold ${
                        activeTicket.slaUrgent
                          ? "bg-[#FF3B30]/15 text-[#FF3B30]"
                          : theme === "dark"
                            ? "bg-[#30D158]/20 text-[#30D158]"
                            : "bg-[#34C759]/15 text-[#1E8E3E]"
                      }`}
                    >
                      SLA {activeTicket.sla}
                    </span>
                  </div>

                  {/* Authentic iMessage Bubbles Area */}
                  <div className="flex-1 space-y-3.5 px-5 py-4">
                    <div
                      className={`text-center text-[0.7rem] font-medium ${
                        theme === "dark" ? "text-[#98989D]" : "text-[#8E8E93]"
                      }`}
                    >
                      Today · {activeTicket.channelLine} stitched
                    </div>

                    {/* Incoming Bubble 1 (Left, iOS Gray) */}
                    <div className="flex flex-col items-start">
                      <div className="mb-1 flex items-center gap-1.5 pl-1">
                        {renderPlatformIcon(
                          activeTicket.inboundA.platform,
                          "h-4 w-4 rounded-sm"
                        )}
                        <span
                          className={`text-[0.7rem] font-medium ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          {activeTicket.inboundA.label}
                        </span>
                      </div>
                      <div
                        className={`max-w-[84%] rounded-[18px] rounded-bl-[5px] px-3.5 py-2.5 text-[0.875rem] leading-[1.42] ${
                          theme === "dark"
                            ? "bg-[#2C2C2E] text-[#FFFFFF]"
                            : "bg-[#E9E9EB] text-[#1C1C1E]"
                        }`}
                      >
                        {activeTicket.inboundA.text}
                      </div>
                    </div>

                    {/* Incoming Bubble 2 (Left, iOS Gray) */}
                    <div className="flex flex-col items-start">
                      <div className="mb-1 flex items-center gap-1.5 pl-1">
                        {renderPlatformIcon(
                          activeTicket.inboundB.platform,
                          "h-4 w-4 rounded-sm"
                        )}
                        <span
                          className={`text-[0.7rem] font-medium ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          {activeTicket.inboundB.label}
                        </span>
                      </div>
                      <div
                        className={`max-w-[84%] rounded-[18px] rounded-bl-[5px] px-3.5 py-2.5 text-[0.875rem] leading-[1.42] ${
                          theme === "dark"
                            ? "bg-[#2C2C2E] text-[#FFFFFF]"
                            : "bg-[#E9E9EB] text-[#1C1C1E]"
                        }`}
                      >
                        {activeTicket.inboundB.text}
                      </div>
                    </div>

                    {/* Outgoing ShiftDesk Reply Bubble (Right, Authentic iMessage Blue) */}
                    <div className="flex flex-col items-end pt-1">
                      <div
                        className={`max-w-[86%] rounded-[18px] rounded-br-[5px] px-3.5 py-2.5 text-[0.875rem] leading-[1.42] text-[#FFFFFF] ${
                          theme === "dark" ? "bg-[#0A84FF]" : "bg-[#007AFF]"
                        }`}
                      >
                        {activeTicket.aiReply}
                      </div>
                      <span
                        className={`mt-1 pr-1 text-[0.7rem] font-medium ${
                          theme === "dark" ? "text-[#98989D]" : "text-[#8E8E93]"
                        }`}
                      >
                        {activeTicket.deliveredTo} · AI {activeTicket.aiCommand}
                      </span>
                    </div>
                  </div>

                  {/* Authentic iPhone Messages Pill Input Bar */}
                  <div
                    className={`border-t px-4 py-3 ${
                      theme === "dark"
                        ? "border-[#2C2C2E] bg-[#1C1C1E]/50"
                        : "border-[#E5E5EA] bg-[#F5F5F7]/40"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-2 rounded-full border py-1.5 pl-4 pr-1.5 text-[0.8125rem] ${
                        theme === "dark"
                          ? "border-[#38383A] bg-[#1C1C1E] text-[#98989D]"
                          : "border-[#D1D1D6] bg-[#FFFFFF] text-[#8E8E93]"
                      }`}
                    >
                      <span className="truncate">
                        Message · Reply via {activeTicket.channelLine} or type{" "}
                        {activeTicket.aiCommand}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.875rem] font-bold text-white ${
                          theme === "dark" ? "bg-[#0A84FF]" : "bg-[#007AFF]"
                        }`}
                        aria-hidden="true"
                      >
                        ↑
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pane 3: Clean iOS Grouped Order Inspector (3 cols) */}
                <div
                  className={`flex flex-col justify-between p-4 lg:col-span-3 ${
                    theme === "dark" ? "bg-[#1C1C1E]" : "bg-[#F5F5F7]"
                  }`}
                >
                  <div>
                    <div
                      className={`mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.04em] ${
                        theme === "dark" ? "text-[#98989D]" : "text-[#8E8E93]"
                      }`}
                    >
                      Order details
                    </div>

                    <div
                      className={`divide-y rounded-xl border ${
                        theme === "dark"
                          ? "divide-[#38383A] border-[#38383A] bg-[#2C2C2E]"
                          : "divide-[#E5E5EA] border-[#E5E5EA] bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="px-3 py-2.5">
                        <div
                          className={`text-[0.7rem] font-medium ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          Payment
                        </div>
                        <div className="mt-0.5 tabular text-[0.875rem] font-semibold">
                          {activeTicket.totalPaid}
                        </div>
                      </div>

                      <div className="px-3 py-2.5">
                        <div
                          className={`text-[0.7rem] font-medium ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          Fulfillment
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[0.875rem] font-semibold">
                          <span
                            className={`h-2 w-2 rounded-full ${activeTicket.stageDot}`}
                            aria-hidden="true"
                          />
                          <span>{activeTicket.stage}</span>
                        </div>
                      </div>

                      <div className="px-3 py-2.5">
                        <div
                          className={`text-[0.7rem] font-medium ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          Item
                        </div>
                        <div className="mt-0.5 text-[0.875rem] font-semibold">
                          {activeTicket.itemName}
                        </div>
                      </div>

                      <div className="px-3 py-2.5">
                        <div
                          className={`text-[0.7rem] font-medium ${
                            theme === "dark"
                              ? "text-[#98989D]"
                              : "text-[#8E8E93]"
                          }`}
                        >
                          Buyer handle
                        </div>
                        <div className="mt-0.5 text-[0.875rem] font-semibold">
                          {activeTicket.handle}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`mt-4 flex items-center gap-1.5 text-[0.75rem] font-medium ${
                      theme === "dark" ? "text-[#30D158]" : "text-[#1E8E3E]"
                    }`}
                  >
                    <span>✓</span>
                    <span>Routes back to buyer&apos;s app</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. HOW IT WORKS — INTERACTIVE NEO-POP DECK (#work)
           ==================================================================== */}
        <section id="work" className="border-b border-[var(--border-hairline)]">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
                How it works
              </h2>
              <span className="tabular text-[0.875rem] font-bold text-[var(--ink-secondary)]">
                {activeCap.index} / 03
              </span>
            </div>

            <div className="neo-deck-grid">
              {/* Left: Featured Card with Cobalt Hard Offset Shadow */}
              <article className="neo-featured-card p-6 sm:p-7">
                <div>
                  <SystemDiagram id={activeCap.id} />

                  <h3 className="font-display mt-6 text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[var(--ink-primary)]">
                    {activeCap.name}
                  </h3>
                  <p className="mt-3 text-[1rem] leading-[1.6] text-[var(--ink-secondary)]">
                    {activeCap.impact}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
                  <span className="tabular text-[0.875rem] font-bold text-[var(--ink-primary)]">
                    {activeCap.metric}
                  </span>
                  <a
                    href="#pricing"
                    className="inline-flex items-center gap-1.5 text-[0.875rem] font-bold text-[#D7552C] no-underline hover:underline"
                  >
                    <span>See pricing</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>

              {/* Right: 3 Clean Typographic Selector Rows */}
              <div className="flex flex-col gap-3.5">
                {CAPABILITIES.map((item) => {
                  const isActive = item.id === activeCap.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-active={isActive ? "true" : "false"}
                      onClick={() => setActiveCapId(item.id)}
                      className="neo-selector-row flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <span className="font-display block text-[1.125rem] font-extrabold leading-tight tracking-[-0.025em]">
                          {item.name}
                        </span>
                        <span
                          className={`mt-1.5 block text-[0.875rem] leading-[1.4] ${
                            isActive
                              ? "text-[#16130F]"
                              : "text-[var(--ink-secondary)]"
                          }`}
                        >
                          {item.tagline}
                        </span>
                      </div>
                      <span className="font-display tabular shrink-0 text-[1.25rem] font-extrabold leading-none">
                        {item.index}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. EMBEDDED OBSIDIAN PLATFORM PROOF STAGE (#visibility)
           ==================================================================== */}
        <section
          id="visibility"
          className="border-b border-[var(--border-hairline)]"
        >
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-20">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
                Platform proof
              </h2>
              <span className="tabular text-[0.875rem] font-bold text-[var(--ink-secondary)]">
                Order #4821 · @walter_w99
              </span>
            </div>

            <div className="neo-obsidian-stage p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262936] pb-5">
                <div
                  role="tablist"
                  aria-label="Platform proof view"
                  className="inline-flex flex-wrap gap-2 border border-[#2B2E3B] bg-[#161821] p-1.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={proofTab === "router"}
                    onClick={() => setProofTab("router")}
                    className={`cursor-pointer px-4 py-2 text-[0.875rem] font-bold transition-colors ${
                      proofTab === "router"
                        ? "bg-[#C6F432] text-[#0D0E12]"
                        : "text-[#B6ACA0] hover:text-[#FFFFFF]"
                    }`}
                  >
                    Multi-platform reply
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={proofTab === "comparison"}
                    onClick={() => setProofTab("comparison")}
                    className={`cursor-pointer px-4 py-2 text-[0.875rem] font-bold transition-colors ${
                      proofTab === "comparison"
                        ? "bg-[#C6F432] text-[#0D0E12]"
                        : "text-[#B6ACA0] hover:text-[#FFFFFF]"
                    }`}
                  >
                    Before vs. after
                  </button>
                </div>
              </div>

              {proofTab === "router" ? (
                <div className="mt-6 grid gap-5 lg:grid-cols-2">
                  {/* Left Card (#FFE103 Sun Yellow): Single Reply Composer */}
                  <div className="flex flex-col justify-between border-2 border-[#FFE103] bg-[#161821] p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                        <span className="font-display text-[1rem] font-extrabold text-[#FFE103]">
                          One reply in ShiftDesk
                        </span>
                        <span className="tabular text-[0.875rem] font-bold text-[#F5EFE6]">
                          {activeMacro.command}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {(["restock", "status", "proof"] as MacroId[]).map(
                          (key) => {
                            const selected = key === macroId;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => {
                                  setMacroId(key);
                                  setDispatchedMacro(null);
                                }}
                                className={`cursor-pointer border px-3 py-1.5 text-[0.875rem] font-bold transition-colors ${
                                  selected
                                    ? "border-[#FFE103] bg-[#FFE103] text-[#16130F]"
                                    : "border-[#32374A] bg-[#0D0E12] text-[#D8D2C8] hover:border-[#FFE103]"
                                }`}
                              >
                                {MACRO_PROOFS[key].command}
                              </button>
                            );
                          }
                        )}
                      </div>

                      <div className="mt-4 border border-[#2D3244] bg-[#0D0E12] p-4 text-[1rem] leading-[1.55] text-[#F5EFE6]">
                        {activeMacro.bubble}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setDispatchedMacro(macroId)}
                        className="btn-vermilion px-4 py-2.5 text-[0.875rem]"
                      >
                        <span>
                          {isDispatched
                            ? "Routed to 4 channels"
                            : "Preview channel routing"}
                        </span>
                        <span aria-hidden="true">→</span>
                      </button>
                      <span className="tabular text-[0.875rem] font-bold text-[#FFE103]">
                        {isDispatched ? "SLA met in 02:14" : "Ready"}
                      </span>
                    </div>
                  </div>

                  {/* Right Card (#C6F432 Volt): 4 Real Platform Outputs */}
                  <div className="border-2 border-[#C6F432] bg-[#161821] p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                      <span className="font-display text-[1rem] font-extrabold text-[#C6F432]">
                        Native platform outputs
                      </span>
                      <span className="tabular text-[0.875rem] font-bold text-[#C6F432]">
                        {isDispatched ? "Sent (4/4)" : "Preview"}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {platformOutputs.map((item) => {
                        const PlatformMark = item.Icon;
                        return (
                          <div
                            key={item.id}
                            className="flex items-start gap-3 border border-[#2D3244] bg-[#0D0E12] p-3"
                          >
                            <PlatformMark className="mt-0.5 h-7 w-7 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 text-[0.875rem] font-bold">
                                <span className={item.nameColor}>
                                  {item.name} · {item.channel}
                                </span>
                                {isDispatched && (
                                  <span className="shrink-0 text-[#C6F432]">
                                    ✓ Sent
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 truncate text-[0.875rem] leading-[1.45] text-[#E5DFD5]">
                                {item.text}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid gap-5 lg:grid-cols-2">
                  {/* Left Card (#FFE103 Sun Yellow): Before ShiftDesk */}
                  <div className="border-2 border-[#FFE103] bg-[#161821] p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                      <span className="font-display text-[1rem] font-extrabold text-[#FFE103]">
                        Before ShiftDesk
                      </span>
                      <span className="tabular text-[0.875rem] font-bold text-[#FFE103]">
                        4 open tabs
                      </span>
                    </div>
                    <div className="mt-4 space-y-2.5">
                      {BEFORE_METRICS.map((row) => (
                        <div
                          key={row.metric}
                          className="flex items-center justify-between gap-3 border border-[#2D3244] bg-[#0D0E12] px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="font-display text-[1rem] font-extrabold text-[#FFE103]"
                              aria-hidden="true"
                            >
                              ×
                            </span>
                            <span className="text-[0.875rem] font-medium text-[#E5DFD5]">
                              {row.label}
                            </span>
                          </div>
                          <span className="font-display tabular shrink-0 text-[1.125rem] font-extrabold text-[#FFE103]">
                            {row.metric}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Card (#C6F432 Electric Volt): After ShiftDesk */}
                  <div className="border-2 border-[#C6F432] bg-[#161821] p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                      <span className="font-display text-[1rem] font-extrabold text-[#C6F432]">
                        After ShiftDesk
                      </span>
                      <span className="tabular text-[0.875rem] font-bold text-[#C6F432]">
                        1 stitched desk
                      </span>
                    </div>
                    <div className="mt-4 space-y-2.5">
                      {AFTER_METRICS.map((row) => (
                        <div
                          key={row.metric}
                          className="flex items-center justify-between gap-3 border border-[#2D3244] bg-[#0D0E12] px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="font-display text-[1rem] font-extrabold text-[#C6F432]"
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                            <span className="text-[0.875rem] font-medium text-[#E5DFD5]">
                              {row.label}
                            </span>
                          </div>
                          <span className="font-display tabular shrink-0 text-[1.125rem] font-extrabold text-[#C6F432]">
                            {row.metric}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ====================================================================
            4. STOCKRELAY-STYLE PAID PRICING (#pricing) — NOTHING FREE
           ==================================================================== */}
        <section
          id="pricing"
          className="border-b border-[var(--border-hairline)]"
        >
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
                  Pay per 100 tickets, or unlock unlimited once.
                </h2>
                <p className="mt-2.5 max-w-[54ch] text-[1rem] leading-[1.55] text-[var(--ink-secondary)]">
                  Simple paid licensing built for active e-commerce support
                  teams. No free tiers, no per-seat tax.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Highlight pricing plan"
                className="inline-flex border-2 border-[#16130F] bg-[var(--bg-surface-2)] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activePlan === "usage"}
                  onClick={() => setActivePlan("usage")}
                  className={`cursor-pointer px-3.5 py-1.5 text-[0.875rem] font-bold transition-colors ${
                    activePlan === "usage"
                      ? "bg-[#FFE103] text-[#16130F]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  $19.99 / 100 tickets
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activePlan === "unlimited"}
                  onClick={() => setActivePlan("unlimited")}
                  className={`cursor-pointer px-3.5 py-1.5 text-[0.875rem] font-bold transition-colors ${
                    activePlan === "unlimited"
                      ? "bg-[#FFE103] text-[#16130F]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  $68.67 one-time unlimited
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {(["usage", "unlimited"] as PlanId[]).map((planKey) => {
                const plan = PLANS[planKey];
                const isHighlighted = activePlan === planKey;
                return (
                  <article
                    key={plan.id}
                    onClick={() => setActivePlan(planKey)}
                    className={`flex cursor-pointer flex-col justify-between border-[3px] p-6 transition-all sm:p-7 ${
                      isHighlighted
                        ? "border-[#16130F] bg-[var(--bg-surface)] shadow-[9px_9px_0_#4F46E5]"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface-2)]"
                    }`}
                  >
                    <div>
                      <div
                        className={`-mx-6 -mt-6 mb-6 flex items-center justify-between gap-3 border-b-2 border-[#16130F] px-6 py-3.5 sm:-mx-7 sm:-mt-7 sm:px-7 ${
                          isHighlighted
                            ? "bg-[#FFE103] text-[#16130F]"
                            : "bg-[#0D0E12] text-[#F5EFE6]"
                        }`}
                      >
                        <span className="font-display text-[1rem] font-extrabold tracking-[-0.02em]">
                          {plan.label}
                        </span>
                        <span className="tabular text-[0.875rem] font-bold">
                          {planKey === "unlimited"
                            ? "Most popular"
                            : "Usage pack"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="tabular text-[1.125rem] font-bold text-[var(--ink-subtle)] line-through">
                          {plan.regularPrice}
                        </span>
                        <span className="font-display tabular text-[clamp(2.25rem,4vw,3rem)] font-extrabold leading-none tracking-[-0.04em] text-[var(--ink-primary)]">
                          {plan.price}
                        </span>
                        <span className="text-[0.875rem] font-medium text-[var(--ink-secondary)]">
                          {plan.unit}
                        </span>
                      </div>

                      <p className="mt-3 text-[1rem] leading-[1.55] text-[var(--ink-secondary)]">
                        {plan.summary}
                      </p>

                      <ul className="mt-6 space-y-2.5 border-t border-[var(--border-hairline)] pt-5 text-[0.875rem] text-[var(--ink-primary)]">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span
                              className="font-bold text-[#D7552C]"
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChoosePlan(planKey);
                        }}
                        className="btn-vermilion w-full px-5 py-3 text-[0.9375rem]"
                      >
                        <span>{plan.cta}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ====================================================================
            5. FULL-BLEED SUN YELLOW PAID ONBOARDING BAND (#get-access)
           ==================================================================== */}
        <section
          id="get-access"
          className="border-b border-[#16130F] bg-[#FFE103] text-[#16130F]"
        >
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-20">
            <div className="neo-cta-card grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#16130F]">
                  Activate ShiftDesk for your store.
                </h2>
                <p className="mt-3 text-[1rem] leading-[1.6] text-[#524A40]">
                  Pick your paid plan and drop your store details. We wire your
                  Discord, Gmail, Shopify, and eBay workspace and send your
                  license key within 24 hours.
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <DiscordIcon className="h-7 w-7" />
                  <GmailIcon className="h-7 w-7" />
                  <ShopifyIcon className="h-7 w-7" />
                  <EbayIcon className="h-7 w-7" />
                </div>
              </div>

              <form
                onSubmit={handleOnboardingSubmit}
                className="space-y-4 lg:col-span-7"
                noValidate
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="store-name"
                      className="block text-[0.875rem] font-bold text-[#16130F]"
                    >
                      Store or brand name
                    </label>
                    <input
                      id="store-name"
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="PixelVault"
                      required
                      className="mt-1.5 h-11 w-full border-2 border-[#16130F] bg-[#F8F3EA] px-3 text-[0.9375rem] text-[#16130F] focus:border-[#D7552C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="work-email"
                      className="block text-[0.875rem] font-bold text-[#16130F]"
                    >
                      Work email
                    </label>
                    <input
                      id="work-email"
                      type="email"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder="owner@yourstore.com"
                      required
                      className="mt-1.5 h-11 w-full border-2 border-[#16130F] bg-[#F8F3EA] px-3 text-[0.9375rem] text-[#16130F] focus:border-[#D7552C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="discord-handle"
                      className="block text-[0.875rem] font-bold text-[#16130F]"
                    >
                      Discord username
                    </label>
                    <input
                      id="discord-handle"
                      type="text"
                      value={discordHandle}
                      onChange={(e) => setDiscordHandle(e.target.value)}
                      placeholder="yourhandle"
                      required
                      className="mt-1.5 h-11 w-full border-2 border-[#16130F] bg-[#F8F3EA] px-3 text-[0.9375rem] text-[#16130F] focus:border-[#D7552C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="selected-plan"
                      className="block text-[0.875rem] font-bold text-[#16130F]"
                    >
                      Paid plan
                    </label>
                    <select
                      id="selected-plan"
                      value={selectedPlanLabel}
                      onChange={(e) => setSelectedPlanLabel(e.target.value)}
                      className="mt-1.5 h-11 w-full border-2 border-[#16130F] bg-[#F8F3EA] px-3 text-[0.9375rem] font-bold text-[#16130F] focus:border-[#D7552C] focus:outline-none"
                    >
                      <option value={PLANS.unlimited.selectValue}>
                        {PLANS.unlimited.selectValue}
                      </option>
                      <option value={PLANS.usage.selectValue}>
                        {PLANS.usage.selectValue}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-vermilion px-6 py-3 text-[0.9375rem] disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Submitting..."
                        : "Request paid onboarding"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <span className="text-[0.875rem] font-medium text-[#524A40]">
                    Invoice &amp; setup link sent within 24h
                  </span>
                </div>

                {formFeedback && (
                  <p
                    role="status"
                    className={`border-2 p-3 text-[0.875rem] font-bold ${
                      formFeedback.type === "ok"
                        ? "border-[#16130F] bg-[#C6F432] text-[#16130F]"
                        : "border-[#D7552C] bg-[#FBE9E2] text-[#16130F]"
                    }`}
                  >
                    {formFeedback.text}
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* ====================================================================
            6. PITCH-BLACK MEGA WORDMARK FOOTER (#0D0D0F)
           ==================================================================== */}
        <footer className="bg-[#0D0D0F] text-[#B6ACA0]">
          <div className="mx-auto max-w-[1180px] px-5 pb-8 pt-10 sm:px-8">
            <div className="overflow-hidden">
              <div className="neo-mega-wordmark" aria-hidden="true">
                SHIFTDESK
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#242429] pt-5 text-[0.875rem]">
              <span>
                Unified Discord, Gmail, Shopify, and eBay support desk for
                high-velocity teams.
              </span>
              <div className="flex items-center gap-5">
                <a
                  href="#pricing"
                  className="font-bold text-[#FFE103] no-underline hover:underline"
                >
                  Pricing
                </a>
                <Link
                  href="/desk"
                  className="font-bold text-[#F5EFE6] no-underline hover:underline"
                >
                  Customer sign in →
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
