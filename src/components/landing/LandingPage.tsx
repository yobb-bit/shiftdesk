"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  GitMerge,
  Layers,
  LayoutGrid,
  Send,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ShiftDeskEmblem } from "@/components/ShiftDeskLogo";
import {
  ThemePillToggle,
  useShiftDeskTheme,
} from "@/components/ThemeControl";
import {
  DiscordIcon,
  GmailIcon,
  HeroPolaroidVisual,
  ShopifyIcon,
} from "./PlatformIcons";
import { SystemDiagram, type SystemDiagramId } from "./SystemDiagrams";

type ProofTabId = "router" | "comparison";
type MacroId = "restock" | "status" | "proof";

interface CapabilityItem {
  id: SystemDiagramId;
  index: string;
  name: string;
  tagline: string;
  impact: string;
  metric: string;
  icon: LucideIcon;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    id: "stitch",
    index: "01",
    name: "Cross-channel stitching",
    tagline: "4 platforms, 1 thread",
    impact:
      "Auto-merges Discord, Gmail, Shopify, and eBay messages for the same order into one timeline.",
    metric: "1 thread replaces 4 tabs",
    icon: GitMerge,
  },
  {
    id: "reply",
    index: "02",
    name: "One reply, any platform",
    tagline: "AI drafts & /macros",
    impact:
      "Drafts grounded replies from live order data and sends natively back to each buyer.",
    metric: "02:14 avg first reply",
    icon: Sparkles,
  },
  {
    id: "handoff",
    index: "03",
    name: "Clean shift handoffs",
    tagline: "1-click team briefs",
    impact:
      "Posts a one-click shift brief to #ops-handoff so the next operator starts with full context.",
    metric: "1-click #ops-handoff brief",
    icon: ClipboardCheck,
  },
];

const MACRO_PROOFS: Record<
  MacroId,
  {
    command: string;
    replyBubble: string;
    discordOut: string;
    gmailOut: string;
    shopifyOut: string;
  }
> = {
  restock: {
    command: "/restock",
    replyBubble:
      "Hi Alex, Order #4821 is paid and @alex_plays99 is next in priority restock (~5 mins).",
    discordOut: "@alex_plays99 #4821 paid, next in priority restock (~5m).",
    gmailOut: "Subject: Order #4821 paid, ~5m priority restock ETA.",
    shopifyOut: "#4821 verified, runner queued for next drop (~5m).",
  },
  status: {
    command: "/status",
    replyBubble:
      "Hi Alex, your Chroma Vault Bundle (#4821) is in Priority Restock for @alex_plays99.",
    discordOut: "#4821 Chroma Vault Bundle is in Priority Restock.",
    gmailOut: "Subject: Order #4821 status, Priority Restock active.",
    shopifyOut: "#4821 Chroma Vault Bundle queued (~5m ETA).",
  },
  proof: {
    command: "/proof",
    replyBubble:
      "Hi Alex, Order #4821 was delivered to @alex_plays99 at 9:42 PM ET (Proof #TR-9942).",
    discordOut: "#4821 delivered to @alex_plays99 (Proof #TR-9942).",
    gmailOut: "Subject: Delivery proof for #4821 (#TR-9942, 9:42 PM).",
    shopifyOut: "#4821 delivered at 9:42 PM ET (Proof #TR-9942).",
  },
};

interface ComparisonMetric {
  metric: string;
  label: string;
  icon: LucideIcon;
}

const BEFORE_METRICS: ComparisonMetric[] = [
  { metric: "4 tabs", label: "Disconnected platforms", icon: LayoutGrid },
  { metric: "14m 20s", label: "Avg first reply", icon: Clock },
  { metric: "Manual", label: "Copy-paste order lookup", icon: Copy },
  { metric: "Blind", label: "Missed shift handoffs", icon: AlertTriangle },
];

const AFTER_METRICS: ComparisonMetric[] = [
  { metric: "1 inbox", label: "Auto-stitched by #4821", icon: GitMerge },
  { metric: "02:14", label: "Avg first reply", icon: Zap },
  { metric: "1-click", label: "Grounded AI & /macros", icon: Sparkles },
  { metric: "Auto", label: "#ops-handoff brief", icon: ClipboardCheck },
];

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
  const [activeCapId, setActiveCapId] = useState<SystemDiagramId>("stitch");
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

  const navLinks: {
    id: string;
    label: string;
    icon: LucideIcon;
    count?: string;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "work", label: "How it works", icon: Layers, count: "03" },
    { id: "visibility", label: "Live proof", icon: Send },
    { id: "contact", label: "Launch desk", icon: ArrowUpRight },
  ];

  const platformOutputs = [
    {
      id: "discord",
      name: "Discord",
      channel: "#ticket-904",
      text: activeMacro.discordOut,
      badgeBg: "bg-[#FFE103]",
      nameColor: "text-[#18C8E6]",
      Icon: DiscordIcon,
    },
    {
      id: "gmail",
      name: "Gmail",
      channel: "Buyer thread",
      text: activeMacro.gmailOut,
      badgeBg: "bg-[#18C8E6]",
      nameColor: "text-[#FFE103]",
      Icon: GmailIcon,
    },
    {
      id: "shopify",
      name: "Shopify",
      channel: "Live chat",
      text: activeMacro.shopifyOut,
      badgeBg: "bg-[#C6F432]",
      nameColor: "text-[#C6F432]",
      Icon: ShopifyIcon,
    },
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
              className="font-display inline-flex items-center gap-2.5 text-[1.5rem] font-extrabold leading-none tracking-[-0.04em] text-[var(--ink-primary)] no-underline"
            >
              <ShiftDeskEmblem size={26} />
              <span>ShiftDesk</span>
            </Link>
            <p className="mt-2 text-[0.875rem] leading-[1.4] text-[var(--ink-secondary)]">
              Multi-platform ticketing &amp; AI ops
            </p>
          </div>

          <nav aria-label="Section anchors" className="neo-rail-nav">
            {navLinks.map((item) => {
              const isActive = activeNav === item.id;
              const NavIcon = item.icon;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  data-active={isActive ? "true" : "false"}
                  onClick={() => setActiveNav(item.id)}
                  className="neo-rail-link"
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <NavIcon
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count && (
                    <span className="tabular shrink-0 text-[0.875rem] font-bold opacity-80">
                      {item.count}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="neo-rail-bottom space-y-4">
          <div className="flex items-start gap-2.5 text-[0.875rem]">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
              aria-hidden="true"
            />
            <div className="grid flex-1 grid-cols-2 gap-3">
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
          </div>

          <Link
            href="/desk"
            className="btn-vermilion w-full px-4 py-2.5 text-[0.875rem]"
          >
            <span>Open live desk</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
              <p className="mt-5 max-w-[48ch] text-[1rem] leading-[1.6] text-[var(--ink-secondary)]">
                Unify Discord, Gmail, Shopify, and eBay tickets with AI replies
                and clean handoffs.
              </p>
              <div className="mt-7">
                <Link
                  href="/desk"
                  className="btn-vermilion px-6 py-3.5 text-[1rem]"
                >
                  <span>Launch live desk</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Tilted Polaroid Snapshot Card (210px, rotate 3deg, Vermilion shadow) */}
            <figure className="neo-polaroid m-0">
              <HeroPolaroidVisual />
              <figcaption className="mt-2.5 text-[0.875rem] font-bold leading-tight text-[#16130F]">
                Manila PH · US Eastern
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 2. INTERACTIVE CAPABILITIES DECK (#work) */}
        <section id="work" className="neo-band">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--ink-primary)]">
              How it works
            </h2>
            <span className="tabular text-[0.875rem] font-bold text-[var(--ink-secondary)]">
              {activeCap.index} / 03
            </span>
          </div>

          <div className="neo-deck-grid">
            {/* Left: Featured Card with Cobalt Hard Offset Shadow */}
            <article className="neo-featured-card p-6">
              <div>
                <SystemDiagram id={activeCap.id} />

                <h3 className="font-display mt-5 text-[clamp(1.5rem,2.6vw,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[var(--ink-primary)]">
                  {activeCap.name}
                </h3>
                <p className="mt-2.5 text-[1rem] leading-[1.55] text-[var(--ink-secondary)]">
                  {activeCap.impact}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
                <span className="tabular text-[0.875rem] font-bold text-[var(--ink-primary)]">
                  {activeCap.metric}
                </span>
                <Link
                  href="/desk"
                  className="inline-flex items-center gap-1.5 text-[0.875rem] font-bold text-[#D7552C] no-underline hover:underline"
                >
                  <span>Open in live desk</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* Right: 3 Clickable Selector Rows */}
            <div className="flex flex-col gap-3.5">
              {CAPABILITIES.map((item) => {
                const isActive = item.id === activeCap.id;
                const RowIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-active={isActive ? "true" : "false"}
                    onClick={() => setActiveCapId(item.id)}
                    className="neo-selector-row"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border-[1.5px] ${
                            isActive
                              ? "border-[#16130F] bg-[#FFFFFF] text-[#16130F]"
                              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                          }`}
                        >
                          <RowIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-display text-[1.0625rem] font-extrabold leading-snug tracking-[-0.025em]">
                            {item.name}
                          </div>
                          <div
                            className={`mt-1 text-[0.875rem] leading-[1.35] ${
                              isActive
                                ? "text-[#16130F]"
                                : "text-[var(--ink-secondary)]"
                            }`}
                          >
                            {item.tagline}
                          </div>
                        </div>
                      </div>
                      <span className="tabular shrink-0 text-[0.875rem] font-bold">
                        {item.index}
                      </span>
                    </div>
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
            <span className="tabular text-[0.875rem] font-bold text-[var(--ink-secondary)]">
              Order #4821 · @alex_plays99
            </span>
          </div>

          <div className="neo-obsidian-stage p-5 sm:p-7">
            {/* Segmented #C6F432 Volt Tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262936] pb-5">
              <div
                role="tablist"
                aria-label="Live proof view"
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

                    <div className="mt-4 border border-[#2D3244] bg-[#0D0E12] p-4 text-[1rem] leading-[1.55] text-[#F5EFE6]">
                      {activeMacro.replyBubble}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setDispatchedMacro(macroId)}
                      className="btn-vermilion px-4 py-2.5 text-[0.875rem]"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isDispatched
                          ? "Routed to 3 channels"
                          : "Route reply now"}
                      </span>
                    </button>
                    <span className="tabular text-[0.875rem] font-bold text-[#FFE103]">
                      {isDispatched ? "SLA met in 02:14" : "Ready to send"}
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
                      {isDispatched ? "Sent (3/3)" : "Live preview"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {platformOutputs.map((platform) => {
                      const PlatformIcon = platform.Icon;
                      return (
                        <div
                          key={platform.id}
                          className="flex items-start gap-3 border border-[#2D3244] bg-[#0D0E12] px-3.5 py-3"
                        >
                          <span
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-[#16130F] text-[#16130F] ${platform.badgeBg}`}
                          >
                            <PlatformIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 text-[0.875rem] font-bold">
                              <span className={platform.nameColor}>
                                {platform.name} · {platform.channel}
                              </span>
                              {isDispatched && (
                                <span className="inline-flex shrink-0 items-center gap-1 text-[#C6F432]">
                                  <Check
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Sent
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[0.875rem] leading-[1.45] text-[#E5DFD5]">
                              {platform.text}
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
                    <span className="text-[0.875rem] font-bold text-[#B6ACA0]">
                      Fragmented
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {BEFORE_METRICS.map((row) => {
                      const MetricIcon = row.icon;
                      return (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3 border border-[#2D3244] bg-[#0D0E12] px-3.5 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <MetricIcon
                              className="h-4 w-4 shrink-0 text-[#FFE103]"
                              aria-hidden="true"
                            />
                            <span className="text-[0.875rem] text-[#E5DFD5]">
                              {row.label}
                            </span>
                          </div>
                          <span className="font-display tabular shrink-0 text-[1.125rem] font-extrabold text-[#FFE103]">
                            {row.metric}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Card (#C6F432 Electric Volt): After ShiftDesk */}
                <div className="border-2 border-[#C6F432] bg-[#161821] p-5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#2A2E3D] pb-3">
                    <span className="font-display text-[1rem] font-extrabold text-[#C6F432]">
                      After ShiftDesk
                    </span>
                    <span className="text-[0.875rem] font-bold text-[#C6F432]">
                      Unified
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {AFTER_METRICS.map((row) => {
                      const MetricIcon = row.icon;
                      return (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3 border border-[#2D3244] bg-[#0D0E12] px-3.5 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <MetricIcon
                              className="h-4 w-4 shrink-0 text-[#C6F432]"
                              aria-hidden="true"
                            />
                            <span className="text-[0.875rem] text-[#E5DFD5]">
                              {row.label}
                            </span>
                          </div>
                          <span className="font-display tabular shrink-0 text-[1.125rem] font-extrabold text-[#C6F432]">
                            {row.metric}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. COLOR-BLOCKED SUN YELLOW CTA BAND (#contact) */}
        <section id="contact" className="neo-cta-band">
          <div className="neo-cta-card flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-[46ch]">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#16130F]">
                Run your next rush hour from one desk.
              </h2>
              <p className="mt-2.5 text-[1rem] leading-[1.55] text-[#524A40]">
                Try the live 3-pane inbox with Discord, Gmail, and Shopify
                tickets.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/desk"
                className="btn-vermilion px-6 py-3.5 text-[1rem]"
              >
                <span>Open live desk</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
              Unified support for Discord, Gmail, Shopify, and eBay.
            </span>
            <Link
              href="/desk"
              className="inline-flex items-center gap-1 font-bold text-[#FFE103] no-underline hover:underline"
            >
              <span>Open live sandbox</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
