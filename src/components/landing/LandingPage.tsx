"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Send } from "lucide-react";
import {
  ThemePillToggle,
  useShiftDeskTheme,
} from "@/components/ThemeControl";

type CapabilityId = "stitch" | "reply" | "handoff";
type ProofTabId = "router" | "comparison";
type MacroId = "restock" | "status" | "proof";

interface CapabilityItem {
  id: CapabilityId;
  index: string;
  name: string;
  category: string;
  impact: string;
  metric: string;
  visualTitle: string;
  visualLines: { label: string; value: string; accent: string }[];
  visualFooter: string;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: "stitch",
    index: "01",
    name: "Cross-channel stitching",
    category: "Identity & orders",
    impact:
      "Detects order numbers like #4821 across Discord, Gmail, Shopify Chat, and eBay, merging every follow-up into one active ticket.",
    metric: "1 stitched thread replaces 4 open tabs",
    visualTitle: "Order #4821 merged timeline",
    visualLines: [
      {
        label: "Discord #ticket-904",
        value: "Handle confirmed: @alex_plays99",
        accent: "#C6F432",
      },
      {
        label: "Gmail support thread",
        value: "Receipt matched ($64.00 paid)",
        accent: "#FFE103",
      },
      {
        label: "Shopify live chat",
        value: "Linked to Chroma Vault Bundle",
        accent: "#18C8E6",
      },
    ],
    visualFooter: "Idempotent ingest via external_message_id",
  },
  {
    id: "reply",
    index: "02",
    name: "One reply, any platform",
    category: "AI drafts & /macros",
    impact:
      "Drafts fact-grounded replies from live fulfillment state and formats /restock, /status, and /proof natively for the buyer's channel.",
    metric: "First-response SLA cut from 14m to 02:14",
    visualTitle: "Grounded co-pilot & slash macros",
    visualLines: [
      {
        label: "Command /restock",
        value: "Injects {{order_number}} + {{handle}} + {{eta}}",
        accent: "#FFE103",
      },
      {
        label: "Verified order state",
        value: "Paid · Priority restock (~5 mins)",
        accent: "#C6F432",
      },
      {
        label: "Outbound routing",
        value: "Replies back to active buyer channel",
        accent: "#18C8E6",
      },
    ],
    visualFooter: "Keyboard shortcuts: J/K queue, R reply, Shift+A draft",
  },
  {
    id: "handoff",
    index: "03",
    name: "Clean shift handoffs",
    category: "Ops & security",
    impact:
      "Generates Discord #ops-handoff shift briefings in one click so incoming operators pick up open escalations without reading 40 threads.",
    metric: "HMAC-verified webhooks & Supabase RLS isolation",
    visualTitle: "Shift handoff brief (#ops-handoff)",
    visualLines: [
      {
        label: "Open escalations",
        value: "4 active · 1 priority restock · 19 resolved",
        accent: "#C6F432",
      },
      {
        label: "Webhook guard",
        value: "Shopify SHA-256 HMAC timingSafeEqual",
        accent: "#18C8E6",
      },
      {
        label: "Tenant isolation",
        value: "Postgres Row Level Security per workspace",
        accent: "#FFE103",
      },
    ],
    visualFooter: "2-way discord.py bridge included in bot/discord_bridge.py",
  },
];

const MACRO_PROOFS: Record<
  MacroId,
  {
    command: string;
    summary: string;
    sourceDraft: string;
    discordOut: string;
    gmailOut: string;
    shopifyOut: string;
  }
> = {
  restock: {
    command: "/restock",
    summary: "Priority restock ETA for Order #4821",
    sourceDraft:
      "Hey {{customer_name}}, payment on {{order_number}} is verified and {{handle}} is next in our priority restock queue ({{eta}}).",
    discordOut:
      "Hey @alex_plays99, payment on #4821 is verified and you are next in priority restock (~5m). I will ping #ticket-904 as soon as your runner joins.",
    gmailOut:
      "Subject: Update on Order #4821. Hi Alex, payment on #4821 ($64.00) is verified and @alex_plays99 is next in priority restock (~5 mins).",
    shopifyOut:
      "Hi Alex, order #4821 is paid and @alex_plays99 is locked in for the next supplier drop (~5 mins). Stay in chat for your link.",
  },
  status: {
    command: "/status",
    summary: "Live fulfillment stage update",
    sourceDraft:
      "Order {{order_number}} ({{item_summary}}) is currently {{fulfillment_status}} for {{handle}}.",
    discordOut:
      "Order #4821 (Chroma Vault Bundle) is currently in Priority Restock for @alex_plays99. Queue spot locked.",
    gmailOut:
      "Subject: Order #4821 status. Hi Alex, your Chroma Vault Bundle is currently in Priority Restock for @alex_plays99.",
    shopifyOut:
      "Quick update on #4821: Chroma Vault Bundle is in Priority Restock for @alex_plays99 (~5m ETA).",
  },
  proof: {
    command: "/proof",
    summary: "Timestamped trade delivery confirmation",
    sourceDraft:
      "Order {{order_number}} was completed for {{handle}} at 9:42 PM ET (Proof #TR-9942). Confirm you are logged into that account.",
    discordOut:
      "Trade ledger confirms #4821 was delivered to @alex_plays99 at 9:42 PM ET (Proof #TR-9942). Please check that exact account.",
    gmailOut:
      "Subject: Delivery proof for #4821. Hi Alex, our trade log confirms delivery to @alex_plays99 at 9:42 PM ET (Proof #TR-9942).",
    shopifyOut:
      "Our delivery log shows #4821 completed for @alex_plays99 at 9:42 PM ET (Proof #TR-9942). Reply here if you need the screenshot.",
  },
};

function formatClock(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}

export function LandingPage() {
  const { theme, setExplicitTheme } = useShiftDeskTheme();
  const [activeNav, setActiveNav] = useState<string>("overview");
  const [activeCapId, setActiveCapId] = useState<CapabilityId>("stitch");
  const [proofTab, setProofTab] = useState<ProofTabId>("router");
  const [macroId, setMacroId] = useState<MacroId>("restock");
  const [dispatchedMacro, setDispatchedMacro] = useState<MacroId | null>(null);
  const [clocks, setClocks] = useState<{ ph: string; et: string }>({
    ph: "20:48",
    et: "07:48",
  });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClocks({
        ph: formatClock(now, "Asia/Manila"),
        et: formatClock(now, "America/New_York"),
      });
    };
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const sections = ["overview", "work", "visibility", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 }
    );

    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const activeCap =
    CAPABILITIES.find((item) => item.id === activeCapId) ?? CAPABILITIES[0];
  const activeMacro = MACRO_PROOFS[macroId];
  const isDispatched = dispatchedMacro === macroId;

  const navLinks = [
    { id: "overview", label: "Overview" },
    { id: "work", label: "Selected systems", count: "03" },
    { id: "visibility", label: "Live proof" },
    { id: "contact", label: "Launch desk" },
  ];

  return (
    <div className="neo-shell">
      {/* ====================================================================
          STICKY LEFT RAIL (260px Desktop / Non-sticky Top Header <= 960px)
         ==================================================================== */}
      <aside className="neo-rail" aria-label="Primary site navigation">
        <div className="neo-rail-top">
          <div>
            <Link
              href="/"
              className="font-display block text-[1.5rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--ink-primary)] no-underline"
            >
              ShiftDesk
            </Link>
            <p className="mt-2 text-[0.875rem] leading-[1.4] text-[var(--ink-secondary)]">
              Multi-platform ticketing &amp; AI ops
            </p>
          </div>

          <nav
            aria-label="Section anchors"
            className="neo-rail-nav"
          >
            {navLinks.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  data-active={isActive ? "true" : "false"}
                  onClick={() => setActiveNav(item.id)}
                  className="neo-rail-link"
                >
                  <span>{item.label}</span>
                  {item.count && (
                    <span className="tabular text-[0.875rem] font-bold opacity-80">
                      {item.count}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="neo-rail-bottom space-y-4">
          <div className="grid grid-cols-2 gap-3 text-[0.875rem]">
            <div>
              <div className="text-[var(--ink-secondary)]">Manila PH</div>
              <div className="tabular font-bold text-[var(--ink-primary)]">
                {clocks.ph}
              </div>
            </div>
            <div>
              <div className="text-[var(--ink-secondary)]">US Eastern</div>
              <div className="tabular font-bold text-[var(--ink-primary)]">
                {clocks.et}
              </div>
            </div>
          </div>

          <Link
            href="/desk"
            className="btn-vermilion w-full px-4 py-2.5 text-[0.875rem]"
          >
            <span>Open live desk</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <ThemePillToggle theme={theme} onSelect={setExplicitTheme} />
        </div>
      </aside>

      {/* ====================================================================
          RIGHT EDITORIAL MAIN CANVAS
         ==================================================================== */}
      <main className="neo-main">
        {/* 1. HERO BAND */}
        <section id="overview" className="neo-band">
          <div className="neo-hero-grid">
            <div>
              <h1 className="font-display text-[clamp(2.5rem,5.2vw,4.3rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[var(--ink-primary)]">
                Reply to every platform from one fast desk.
              </h1>
              <p className="mt-5 max-w-[56ch] text-[1rem] leading-[1.6] text-[var(--ink-secondary)]">
                Unify Discord tickets, Gmail threads, Shopify Chat, and eBay
                messages into one chronological inbox with grounded AI replies
                and one-click shift handoffs.
              </p>
              <div className="mt-7">
                <Link
                  href="/desk"
                  className="btn-vermilion px-6 py-3.5 text-[1rem]"
                >
                  <span>Launch live desk</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Tilted Polaroid Snapshot Card (210px, rotate 3deg, Vermilion shadow) */}
            <figure className="neo-polaroid m-0">
              <div className="border-2 border-[#16130F] bg-[#0D0E12] p-3 text-[#F5EFE6]">
                <div className="flex items-center justify-between border-b border-[#2B2E3B] pb-2 text-[0.875rem] font-bold tabular">
                  <span>#4821</span>
                  <span className="text-[#C6F432]">02:14</span>
                </div>
                <div className="mt-2.5 space-y-2 text-[0.875rem]">
                  <div className="bg-[#FFE103] px-2 py-1 font-bold text-[#16130F]">
                    Discord #904
                  </div>
                  <div className="bg-[#18C8E6] px-2 py-1 font-bold text-[#16130F]">
                    Gmail Thread
                  </div>
                  <div className="bg-[#C6F432] px-2 py-1 font-bold text-[#16130F]">
                    Shopify Chat
                  </div>
                </div>
              </div>
              <figcaption className="mt-2.5 text-[0.875rem] font-bold leading-tight text-[#16130F]">
                Manila PH · US Eastern
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 2. INTERACTIVE CAPABILITIES DECK (#work) */}
        <section id="work" className="neo-band">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
              Selected systems
            </h2>
            <p className="text-[0.875rem] font-medium text-[var(--ink-secondary)]">
              Select a workflow to inspect how ShiftDesk handles rush traffic.
            </p>
          </div>

          <div className="neo-deck-grid">
            {/* Left: Featured Card with Cobalt Hard Offset Shadow */}
            <article className="neo-featured-card p-6 sm:p-7">
              <div>
                {/* Neo-Pop Obsidian Visual Block */}
                <div className="border-2 border-[#16130F] bg-[#0D0E12] p-5 text-[#F5EFE6]">
                  <div className="flex items-center justify-between gap-3 border-b border-[#262936] pb-3">
                    <span className="font-display text-[1rem] font-bold tracking-[-0.02em] text-[#FFFFFF]">
                      {activeCap.visualTitle}
                    </span>
                    <span className="tabular text-[0.875rem] font-bold text-[#FFE103]">
                      {activeCap.index} / 03
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {activeCap.visualLines.map((line) => (
                      <div
                        key={line.label}
                        className="flex flex-wrap items-center justify-between gap-2 border border-[#262936] bg-[#161821] px-3.5 py-2.5 text-[0.875rem]"
                      >
                        <span
                          className="font-bold"
                          style={{ color: line.accent }}
                        >
                          {line.label}
                        </span>
                        <span className="text-[#E5DFD5]">{line.value}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3.5 text-[0.875rem] text-[#B6ACA0]">
                    {activeCap.visualFooter}
                  </p>
                </div>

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
                <Link
                  href="/desk"
                  className="inline-flex items-center gap-1.5 text-[0.875rem] font-bold text-[#D7552C] no-underline hover:underline"
                >
                  <span>Inspect in live desk</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {/* Right: 3 Clickable Selector Rows */}
            <div className="flex flex-col justify-between gap-3.5">
              {CAPABILITIES.map((item) => {
                const isActive = item.id === activeCap.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-active={isActive ? "true" : "false"}
                    onClick={() => setActiveCapId(item.id)}
                    className="neo-selector-row flex flex-1 flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-[1.125rem] font-extrabold tracking-[-0.025em]">
                        {item.name}
                      </span>
                      <span className="tabular text-[0.875rem] font-bold">
                        {item.index}
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-[0.875rem] leading-[1.5] ${
                        isActive
                          ? "text-[#16130F]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      {item.category} · {item.metric}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. EMBEDDED OBSIDIAN LIVE PROOF STAGE (#visibility) */}
        <section id="visibility" className="neo-band">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
              Live reply proof
            </h2>
            <p className="text-[0.875rem] font-medium text-[var(--ink-secondary)]">
              Compare centralized multi-platform dispatch against disconnected
              support tabs.
            </p>
          </div>

          <div className="neo-obsidian-stage p-5 sm:p-7">
            {/* Segmented #C6F432 Volt Tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262936] pb-5">
              <div
                role="tablist"
                aria-label="Live proof view"
                className="inline-flex flex-wrap gap-2 bg-[#161821] p-1.5 border border-[#2B2E3B]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={proofTab === "router"}
                  onClick={() => setProofTab("router")}
                  className={`px-4 py-2 text-[0.875rem] font-bold transition-colors cursor-pointer ${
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
                  className={`px-4 py-2 text-[0.875rem] font-bold transition-colors cursor-pointer ${
                    proofTab === "comparison"
                      ? "bg-[#C6F432] text-[#0D0E12]"
                      : "text-[#B6ACA0] hover:text-[#FFFFFF]"
                  }`}
                >
                  Before vs. after rush
                </button>
              </div>

              <span className="tabular text-[0.875rem] font-medium text-[#B6ACA0]">
                Order #4821 · @alex_plays99
              </span>
            </div>

            {proofTab === "router" ? (
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {/* Left Proof Card (#FFE103 Sun Yellow accent) */}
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

                    <p className="mt-4 text-[0.875rem] text-[#B6ACA0]">
                      {activeMacro.summary}
                    </p>

                    <div className="mt-3 border border-[#2D3244] bg-[#0D0E12] p-4 text-[1rem] leading-[1.55] text-[#F5EFE6]">
                      {activeMacro.sourceDraft}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setDispatchedMacro(macroId)}
                      className="btn-vermilion px-4 py-2.5 text-[0.875rem]"
                    >
                      <Send className="h-4 w-4" />
                      <span>
                        {isDispatched
                          ? "Routed to all 3 channels"
                          : "Route reply now"}
                      </span>
                    </button>
                    <span className="tabular text-[0.875rem] font-bold text-[#FFE103]">
                      {isDispatched ? "SLA met in 02:14" : "Ready to dispatch"}
                    </span>
                  </div>
                </div>

                {/* Right Proof Card (#C6F432 Electric Volt accent) */}
                <div className="border-2 border-[#C6F432] bg-[#161821] p-5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                    <span className="font-display text-[1rem] font-extrabold text-[#C6F432]">
                      Native platform outputs
                    </span>
                    <span className="tabular text-[0.875rem] font-bold text-[#C6F432]">
                      {isDispatched ? "Delivered (3/3)" : "Live preview"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      <div className="flex items-center justify-between text-[0.875rem] font-bold">
                        <span className="text-[#18C8E6]">
                          Discord · #ticket-904
                        </span>
                        {isDispatched && (
                          <span className="inline-flex items-center gap-1 text-[#C6F432]">
                            <Check className="h-3.5 w-3.5" />
                            Sent
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[0.875rem] leading-[1.55] text-[#E5DFD5]">
                        {activeMacro.discordOut}
                      </p>
                    </div>

                    <div className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      <div className="flex items-center justify-between text-[0.875rem] font-bold">
                        <span className="text-[#FFE103]">
                          Gmail · Buyer thread
                        </span>
                        {isDispatched && (
                          <span className="inline-flex items-center gap-1 text-[#C6F432]">
                            <Check className="h-3.5 w-3.5" />
                            Sent
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[0.875rem] leading-[1.55] text-[#E5DFD5]">
                        {activeMacro.gmailOut}
                      </p>
                    </div>

                    <div className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      <div className="flex items-center justify-between text-[0.875rem] font-bold">
                        <span className="text-[#C6F432]">
                          Shopify Chat · Live inbox
                        </span>
                        {isDispatched && (
                          <span className="inline-flex items-center gap-1 text-[#C6F432]">
                            <Check className="h-3.5 w-3.5" />
                            Sent
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[0.875rem] leading-[1.55] text-[#E5DFD5]">
                        {activeMacro.shopifyOut}
                      </p>
                    </div>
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
                      14m 20s avg reply
                    </span>
                  </div>
                  <ul className="mt-4 space-y-3 text-[1rem] leading-[1.55] text-[#E5DFD5]">
                    <li className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      Buyers message Discord, Gmail, and Shopify separately for
                      the same order, forcing operators to answer twice.
                    </li>
                    <li className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      Manual copy-pasting of order numbers, Roblox handles, and
                      stock status slows down peak US rush hours.
                    </li>
                    <li className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      Incoming night shift starts blind without an organized
                      list of restock blockers or open disputes.
                    </li>
                  </ul>
                </div>

                {/* Right Card (#C6F432 Electric Volt): After ShiftDesk */}
                <div className="border-2 border-[#C6F432] bg-[#161821] p-5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                    <span className="font-display text-[1rem] font-extrabold text-[#C6F432]">
                      After ShiftDesk
                    </span>
                    <span className="tabular text-[0.875rem] font-bold text-[#C6F432]">
                      02:14 avg reply
                    </span>
                  </div>
                  <ul className="mt-4 space-y-3 text-[1rem] leading-[1.55] text-[#E5DFD5]">
                    <li className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      Order #4821 stitches Discord #ticket-904, Gmail, and
                      Shopify Chat into a single chronological conversation.
                    </li>
                    <li className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      Shift+A drafts a fact-grounded reply citing exact paid
                      status, handle @alex_plays99, and live restock ETA.
                    </li>
                    <li className="border border-[#2D3244] bg-[#0D0E12] p-3.5">
                      One click posts a clean Markdown shift handoff report to
                      #ops-handoff for the next timezone operator.
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. COLOR-BLOCKED SUN YELLOW CTA BAND (#contact) */}
        <section id="contact" className="neo-cta-band">
          <div className="neo-cta-card flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-[54ch]">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#16130F]">
                Run your next rush hour from one desk.
              </h2>
              <p className="mt-2.5 text-[1rem] leading-[1.6] text-[#524A40]">
                Open the live 3-pane cockpit with simulated Discord, Gmail, and
                Shopify tickets directly in your browser.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/desk"
                className="btn-vermilion px-6 py-3.5 text-[1rem]"
              >
                <span>Open live desk</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/desk?sim=1"
                className="text-[0.875rem] font-bold text-[#16130F] underline underline-offset-4 hover:text-[#D7552C]"
              >
                Start rush-hour sim
              </Link>
            </div>
          </div>
        </section>

        {/* 5. PITCH-BLACK MEGA WORDMARK FOOTER (#0D0D0F) */}
        <footer className="neo-footer">
          <div className="overflow-hidden">
            <div className="neo-mega-wordmark" aria-hidden="true">
              SHIFTDESK
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#242429] pt-4 text-[0.875rem] text-[#B6ACA0]">
            <span>
              Next.js, TypeScript, Supabase RLS, and discord.py for unified
              multi-platform support.
            </span>
            <Link
              href="/desk"
              className="font-bold text-[#FFE103] no-underline hover:underline"
            >
              Open live sandbox →
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
