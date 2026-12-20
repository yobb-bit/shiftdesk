"use client";

import { Mail, MessageSquare, ShoppingBag, StickyNote } from "lucide-react";
import type { MessageChannel } from "@/lib/types";

interface ChannelIconProps {
  channel: MessageChannel;
  className?: string;
}

export function ChannelIcon({
  channel,
  className = "h-3.5 w-3.5",
}: ChannelIconProps) {
  switch (channel) {
    case "discord":
      return (
        <MessageSquare
          className={`${className} text-[var(--status-discord)]`}
          aria-hidden="true"
        />
      );
    case "email":
      return (
        <Mail
          className={`${className} text-[var(--status-email)]`}
          aria-hidden="true"
        />
      );
    case "shopify_chat":
      return (
        <ShoppingBag
          className={`${className} text-[var(--status-shopify)]`}
          aria-hidden="true"
        />
      );
    case "internal_note":
      return (
        <StickyNote
          className={`${className} text-[var(--status-warning)]`}
          aria-hidden="true"
        />
      );
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
