"use client";

interface IconProps {
  className?: string;
}

/**
 * Official Discord App Icon — Blurple (#5865F2) tile + authentic Clyde mark
 */
export function DiscordIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="9" fill="#5865F2" />
      <path
        d="M29.98 11.79a21.9 21.9 0 0 0-5.41-1.68.08.08 0 0 0-.09.04c-.23.42-.49.96-.67 1.38a20.23 20.23 0 0 0-6.08 0 14 14 0 0 0-.68-1.38.08.08 0 0 0-.09-.04 21.84 21.84 0 0 0-5.41 1.68.08.08 0 0 0-.04.03C8.06 16.99 7.12 22.02 7.58 26.98a.09.09 0 0 0 .03.06 22.04 22.04 0 0 0 6.64 3.36.09.09 0 0 0 .09-.03c.51-.7.97-1.44 1.36-2.21a.08.08 0 0 0-.05-.12 14.52 14.52 0 0 1-2.07-.99.09.09 0 0 1-.01-.14c.14-.1.28-.21.41-.32a.08.08 0 0 1 .09-.01c4.35 1.99 9.06 1.99 13.36 0a.08.08 0 0 1 .09.01c.13.11.27.22.41.32a.09.09 0 0 1-.01.14c-.66.39-1.35.72-2.07.99a.08.08 0 0 0-.05.12c.4.77.85 1.51 1.36 2.21a.08.08 0 0 0 .09.03 21.97 21.97 0 0 0 6.65-3.36.09.09 0 0 0 .03-.06c.56-5.73-.93-10.72-3.93-15.13a.07.07 0 0 0-.03-.03zM16.36 23.94c-1.31 0-2.39-1.2-2.39-2.68 0-1.48 1.06-2.68 2.39-2.68 1.34 0 2.41 1.21 2.39 2.68 0 1.48-1.06 2.68-2.39 2.68zm8.83 0c-1.31 0-2.39-1.2-2.39-2.68 0-1.48 1.06-2.68 2.39-2.68 1.34 0 2.41 1.21 2.39 2.68 0 1.48-1.05 2.68-2.39 2.68z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official Gmail App Icon — White tile + authentic 4-color Google Gmail M
 */
export function GmailIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="9" fill="#FFFFFF" />
      <g transform="translate(6 9.5) scale(1.1667)">
        {/* Blue left leg */}
        <path
          d="M1.64 18h3.82V8.73L0 4.64v11.72C0 17.27.73 18 1.64 18Z"
          fill="#4285F4"
        />
        {/* Green right leg */}
        <path
          d="M18.54 18h3.82c.91 0 1.64-.73 1.64-1.64V4.64l-5.46 4.09V18Z"
          fill="#34A853"
        />
        {/* Yellow top-right wing */}
        <path
          d="M18.54 1.64v7.09L24 4.64V2.45C24 .43 21.69-.72 20.07.49l-1.53 1.15Z"
          fill="#FBBC04"
        />
        {/* Red center V */}
        <path
          d="M5.46 8.73V1.64L12 6.55l6.54-4.91v7.09L12 13.64 5.46 8.73Z"
          fill="#EA4335"
        />
        {/* Dark red top-left wing */}
        <path
          d="M0 2.45v2.19l5.46 4.09V1.64L3.93.49C2.31-.72 0 .43 0 2.45Z"
          fill="#C5221F"
        />
      </g>
    </svg>
  );
}

/**
 * Official Shopify App Icon — Authentic two-tone green shopping bag + white S
 */
export function ShopifyIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="9" fill="#FFFFFF" />
      {/* Back bag handle */}
      <path
        d="M22.6 11.2C22.3 7.9 20.7 6.0 18.6 6.0C16.6 6.0 15.1 7.9 14.7 11.4"
        stroke="#5E8E3E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Front bag handle */}
      <path
        d="M20.3 11.4C20.1 8.5 18.9 6.9 17.3 6.9C15.6 6.9 14.3 8.6 13.8 11.7"
        stroke="#7AB55C"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Bright Shopify green front face */}
      <path
        d="M10.0 12.0L25.4 10.6L24.8 34.4L7.8 31.3L10.0 12.0Z"
        fill="#95BF47"
      />
      {/* Darker Shopify green 3D right gusset */}
      <path
        d="M25.4 10.6L29.1 11.5L32.2 32.6L24.8 34.4L25.4 10.6Z"
        fill="#5E8E3E"
      />
      {/* Crisp white Shopify S */}
      <path
        d="M21.0 17.4C20.2 17.0 19.3 16.8 18.3 16.9C16.5 17.0 16.3 18.1 16.3 18.5C16.4 20.0 20.4 20.3 20.7 23.9C20.9 26.8 19.2 28.7 16.7 28.9C13.8 29.1 12.2 27.4 12.2 27.4L12.8 24.7C12.8 24.7 14.4 26.0 15.7 25.9C16.6 25.8 16.9 25.1 16.9 24.6C16.7 22.6 13.5 22.7 13.3 19.4C13.1 16.6 14.9 13.8 19.0 13.5C20.6 13.4 21.4 13.8 21.4 13.8L21.0 17.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official eBay App Icon — White tile + authentic 4-color overlapping ebay wordmark
 */
export function EbayIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="9" fill="#FFFFFF" />
      <text
        x="20"
        y="24.2"
        textAnchor="middle"
        fontSize="13.5"
        fontWeight="800"
        letterSpacing="-0.9"
        fontFamily="'DM Sans', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif"
      >
        <tspan fill="#E53238">e</tspan>
        <tspan fill="#0064D2">b</tspan>
        <tspan fill="#F5AF02">a</tspan>
        <tspan fill="#86B817">y</tspan>
      </text>
    </svg>
  );
}

export function HeroPolaroidVisual() {
  return (
    <div
      className="border-2 border-[#16130F] bg-[#0D0E12] p-3 text-[#F5EFE6]"
      aria-label="Discord, Gmail, Shopify, and eBay unified into ShiftDesk"
    >
      <div className="grid grid-cols-2 gap-2.5">
        <div
          className="flex h-12 items-center justify-center rounded-lg border border-[#262936] bg-[#161821]"
          title="Discord"
        >
          <DiscordIcon className="h-8 w-8" />
        </div>
        <div
          className="flex h-12 items-center justify-center rounded-lg border border-[#262936] bg-[#161821]"
          title="Gmail"
        >
          <GmailIcon className="h-8 w-8" />
        </div>
        <div
          className="flex h-12 items-center justify-center rounded-lg border border-[#262936] bg-[#161821]"
          title="Shopify"
        >
          <ShopifyIcon className="h-8 w-8" />
        </div>
        <div
          className="flex h-12 items-center justify-center rounded-lg border border-[#262936] bg-[#161821]"
          title="eBay"
        >
          <EbayIcon className="h-8 w-8" />
        </div>
      </div>

      <div className="my-2 flex justify-center" aria-hidden="true">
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
          1 Inbox
        </span>
        <span className="tabular font-display text-[0.8125rem] font-extrabold leading-none text-[#C6F432]">
          02:14
        </span>
      </div>
    </div>
  );
}
