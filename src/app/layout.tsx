import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShiftDesk | Unified Multi-Platform Support Desk",
  description:
    "Reply to Discord tickets, Gmail threads, Shopify Chat, and eBay messages from one fast desk with grounded AI drafts and clean shift handoffs.",
  icons: {
    icon: "/shiftdesk-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&family=Sora:wght@700;800&display=swap"
        />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
