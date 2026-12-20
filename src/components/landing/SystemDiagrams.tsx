"use client";

import { Check, Send } from "lucide-react";
import { DiscordIcon, GmailIcon, ShopifyIcon } from "./PlatformIcons";

export type SystemDiagramId = "stitch" | "reply" | "handoff";

const STITCH_CHANNELS = [
  {
    name: "Discord",
    bg: "#FFE103",
    Icon: DiscordIcon,
  },
  {
    name: "Gmail",
    bg: "#18C8E6",
    Icon: GmailIcon,
  },
  {
    name: "Shopify",
    bg: "#C6F432",
    Icon: ShopifyIcon,
  },
] as const;

const HANDOFF_STATS = [
  {
    value: "4",
    label: "Open",
    bg: "#FFE103",
    ink: "#16130F",
  },
  {
    value: "1",
    label: "Restock",
    bg: "#D7552C",
    ink: "#FFFFFF",
  },
  {
    value: "19",
    label: "Done",
    bg: "#C6F432",
    ink: "#16130F",
  },
] as const;

function StitchDiagram() {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-0">
      {/* 3 Source Channel Tiles */}
      <div className="grid grid-cols-3 gap-2 sm:w-[140px] sm:shrink-0 sm:grid-cols-1">
        {STITCH_CHANNELS.map(({ name, bg, Icon }) => (
          <div
            key={name}
            className="flex flex-col items-center justify-center gap-1.5 border-2 border-[#16130F] px-2 py-2.5 text-[#16130F] sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3 sm:py-2"
            style={{ backgroundColor: bg }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="font-display text-[0.75rem] font-extrabold leading-none tracking-[-0.02em] sm:text-[0.8125rem]">
              {name}
            </span>
          </div>
        ))}
      </div>

      {/* Mobile Downward Merge Connector */}
      <div className="flex justify-center sm:hidden" aria-hidden="true">
        <svg viewBox="0 0 240 28" fill="none" className="h-7 w-full">
          <path
            d="M40 2V12H200V2"
            stroke="#52586D"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <path
            d="M120 2V23"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <path
            d="M114 18.5L120 24.5L126 18.5"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Desktop Rightward Merge Connector */}
      <div
        className="hidden w-12 shrink-0 items-center justify-center sm:flex"
        aria-hidden="true"
      >
        <svg viewBox="0 0 48 124" fill="none" className="h-[124px] w-12">
          <path
            d="M2 18H22V106H2"
            stroke="#52586D"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <path
            d="M2 62H42"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <path
            d="M36 56L43 62L36 68"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Unified Target Thread Block */}
      <div className="min-w-0 flex-1 border-2 border-[#C6F432] bg-[#161821] p-4 shadow-[4px_4px_0_#16130F]">
        <div className="flex items-center justify-between gap-2">
          <span className="tabular font-display text-[0.9375rem] font-extrabold leading-tight tracking-[-0.02em] text-[#FFFFFF]">
            #4821 · 1 Thread
          </span>
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#16130F] bg-[#C6F432] text-[#16130F]"
            aria-label="Merged"
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#262936] pt-3">
          <span className="truncate font-display text-[0.875rem] font-bold text-[#E5DFD5]">
            @alex_plays99
          </span>
          <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
            <span className="h-2.5 w-2.5 bg-[#FFE103]" />
            <span className="h-2.5 w-2.5 bg-[#18C8E6]" />
            <span className="h-2.5 w-2.5 bg-[#C6F432]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ReplyDiagram() {
  return (
    <div className="flex flex-col">
      {/* Compact Composer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#2B2E3B] bg-[#161821] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="border border-[#16130F] bg-[#FFE103] px-2 py-0.5 font-display text-[0.8125rem] font-extrabold leading-tight text-[#16130F]">
            /restock
          </span>
          <span className="border border-[#3A3F52] bg-[#0D0E12] px-2 py-0.5 text-[0.75rem] font-bold leading-tight text-[#E5DFD5]">
            Shift+A
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 border-2 border-[#16130F] bg-[#D7552C] px-2.5 py-1 text-[0.75rem] font-extrabold leading-none text-[#FFFFFF] shadow-[2px_2px_0_#16130F]">
          <span>Send</span>
          <Send className="h-3 w-3" />
        </span>
      </div>

      {/* 1-to-3 Fan-Out Connector */}
      <div className="flex justify-center" aria-hidden="true">
        <svg viewBox="0 0 300 32" fill="none" className="h-8 w-full">
          <path
            d="M150 2V14"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <path
            d="M50 26V14H250V26"
            stroke="#52586D"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <path
            d="M150 14V26"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <path
            d="M45.5 22.5L50 27L54.5 22.5"
            stroke="#C6F432"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M145.5 22.5L150 27L154.5 22.5"
            stroke="#C6F432"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M245.5 22.5L250 27L254.5 22.5"
            stroke="#C6F432"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* 3 Platform Cards with Volt Sent Checkmarks */}
      <div className="grid grid-cols-3 gap-2">
        {STITCH_CHANNELS.map(({ name, bg, Icon }) => (
          <div
            key={name}
            className="flex min-w-0 flex-col items-center gap-2 border-2 border-[#262936] bg-[#161821] px-2 py-3 text-center"
          >
            <div
              className="flex h-9 w-9 items-center justify-center border-2 border-[#16130F] text-[#16130F]"
              style={{ backgroundColor: bg }}
            >
              <Icon className="h-4 w-4" />
            </div>
            <span className="font-display text-[0.75rem] font-extrabold leading-none tracking-[-0.02em] text-[#FFFFFF] sm:text-[0.8125rem]">
              {name}
            </span>
            <span className="inline-flex items-center gap-1 bg-[#C6F432] px-1.5 py-0.5 text-[0.6875rem] font-extrabold leading-none text-[#16130F]">
              <Check className="h-3 w-3 stroke-[3]" />
              <span>Sent</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HandoffDiagram() {
  return (
    <div className="flex flex-col">
      {/* 3-Stat Scoreboard Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {HANDOFF_STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-0 flex-col items-center justify-center border-2 border-[#16130F] px-2 py-3.5 text-center"
            style={{ backgroundColor: stat.bg, color: stat.ink }}
          >
            <span className="tabular font-display text-[1.875rem] font-extrabold leading-none tracking-[-0.04em] sm:text-[2.25rem]">
              {stat.value}
            </span>
            <span className="mt-1.5 font-display text-[0.75rem] font-extrabold leading-none tracking-[-0.01em] sm:text-[0.8125rem]">
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {/* Compact Downward Connector */}
      <div className="flex justify-center" aria-hidden="true">
        <svg viewBox="0 0 120 20" fill="none" className="h-5 w-28">
          <path
            d="M60 2V15"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <path
            d="M55 11.5L60 16.5L65 11.5"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Compact #ops-handoff Discord Bar */}
      <div className="flex items-center justify-between gap-2.5 border-2 border-[#2B2E3B] bg-[#161821] px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-[#16130F] bg-[#FFE103] text-[#16130F]">
            <DiscordIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-[0.875rem] font-extrabold leading-tight text-[#FFFFFF]">
              #ops-handoff
            </div>
            <div className="truncate text-[0.75rem] font-medium leading-tight text-[#B6ACA0]">
              1-click shift brief
            </div>
          </div>
        </div>

        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-[#16130F] bg-[#C6F432] text-[#16130F]"
          aria-label="Sent"
        >
          <Check className="h-4 w-4 stroke-[3]" />
        </span>
      </div>
    </div>
  );
}

export function SystemDiagram({ id }: { id: SystemDiagramId }) {
  return (
    <div className="border-2 border-[#16130F] bg-[#0D0E12] p-4 text-[#F5EFE6] sm:p-5">
      {id === "stitch" && <StitchDiagram />}
      {id === "reply" && <ReplyDiagram />}
      {id === "handoff" && <HandoffDiagram />}
    </div>
  );
}
