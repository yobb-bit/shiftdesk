"use client";

import { useId } from "react";

interface IconProps {
  className?: string;
}

export function DiscordIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

export function GmailIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M2 6.2c0-1.5 1.7-2.4 2.9-1.5L12 9.95l7.1-5.25c1.2-.9 2.9 0 2.9 1.5V18a2 2 0 0 1-2 2h-3v-8.75L12 15l-5-3.75V20H4a2 2 0 0 1-2-2V6.2z" />
    </svg>
  );
}

export function ShopifyIcon({ className = "h-5 w-5" }: IconProps) {
  const maskId = useId();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="#FFFFFF" />
          <path
            d="M14.6 11.4c-.45-.75-1.4-1.15-2.5-1.15-1.45 0-2.55.72-2.55 1.85 0 1.2.95 1.65 2.55 2.02 1.65.38 2.65.88 2.65 2.13 0 1.25-1.15 2.05-2.75 2.05-1.35 0-2.4-.45-2.95-1.25"
            stroke="#000000"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </mask>
      </defs>
      <path
        d="M9 7.2V5.6C9 3.6 10.35 2.2 12 2.2s3 1.4 3 3.4v1.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M5.1 7.2h13.8a1 1 0 0 1 .99.88l1.35 11.7a1.5 1.5 0 0 1-1.49 1.67H4.25a1.5 1.5 0 0 1-1.49-1.67l1.35-11.7a1 1 0 0 1 .99-.88Z"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

export function EbayIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1.5"
        y="3.5"
        width="33"
        height="17"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <text
        x="18"
        y="12.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontSize="11.2"
        fontWeight="800"
        letterSpacing="-0.55"
        fontFamily="var(--font-display), Sora, sans-serif"
      >
        ebay
      </text>
    </svg>
  );
}

export function HeroPolaroidVisual() {
  return (
    <div
      className="border-2 border-[#16130F] bg-[#0D0E12] p-2.5 text-[#F5EFE6]"
      aria-label="Discord, Gmail, Shopify, and eBay unified into 1 Desk"
    >
      <div className="grid grid-cols-2 gap-2">
        <div
          className="flex h-11 items-center justify-center border-2 border-[#16130F] bg-[#FFE103] text-[#16130F]"
          title="Discord"
        >
          <DiscordIcon className="h-5 w-5" />
        </div>
        <div
          className="flex h-11 items-center justify-center border-2 border-[#16130F] bg-[#18C8E6] text-[#16130F]"
          title="Gmail"
        >
          <GmailIcon className="h-5 w-5" />
        </div>
        <div
          className="flex h-11 items-center justify-center border-2 border-[#16130F] bg-[#C6F432] text-[#16130F]"
          title="Shopify"
        >
          <ShopifyIcon className="h-5 w-5" />
        </div>
        <div
          className="flex h-11 items-center justify-center border-2 border-[#16130F] bg-[#FFFFFF] text-[#16130F]"
          title="eBay"
        >
          <EbayIcon className="h-6 w-9" />
        </div>
      </div>

      <div className="my-1.5 flex justify-center" aria-hidden="true">
        <svg viewBox="0 0 120 22" fill="none" className="h-5 w-full">
          <path
            d="M30 2V10H90V2"
            stroke="#52586D"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <path
            d="M60 10V18"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <path
            d="M55 14.5L60 19.5L65 14.5"
            stroke="#C6F432"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 border-2 border-[#C6F432] bg-[#161821] px-2.5 py-2">
        <span className="font-display text-[0.8125rem] font-extrabold leading-none tracking-[-0.02em] text-[#FFFFFF]">
          1 Desk
        </span>
        <span className="tabular font-display text-[0.8125rem] font-extrabold leading-none text-[#C6F432]">
          02:14
        </span>
      </div>
    </div>
  );
}
