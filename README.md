# ShiftDesk

Keyboard-first support and operations cockpit built for Discord-native online stores and lean remote fulfillment teams.

ShiftDesk unifies **Discord Tickets, Email, and Shopify Chat** into one chronological thread alongside **live order & digital fulfillment state**, **fact-grounded AI reply drafts**, **live-variable `/macros`**, and **one-click Shift Handoff briefings**.

## Core Capabilities

- **Cross-Channel Identity Stitching (`src/lib/stitch.ts`)**: Automatically detects order numbers (`#4821`), matches customers across Email, Discord ID, and Shopify orders, merges multi-channel follow-ups into one open thread, and enforces webhook idempotency via `external_message_id`.
- **Keyboard-First 3-Pane Cockpit**: Navigate with `J`/`K`, reply with `R`, switch to Internal Notes with `N`, resolve with `E`, trigger AI drafts with `Shift+A`, or open the global command palette with `Cmd+K`.
- **Grounded AI Co-Pilot (`/api/ai/draft`)**: Uses Gemini (`GEMINI_API_KEY`) when configured, or falls back to a deterministic fact-grounded local engine so live demos always cite verified order state without hallucinating policies.
- **Live-Variable Slash Macros (`src/lib/macros.ts`)**: Type `/status`, `/restock`, `/verify`, `/delivered`, or `/proof` to interpolate `{{customer_name}}`, `{{order_number}}`, `{{handle}}`, `{{fulfillment_status}}`, `{{item_summary}}`, and `{{eta}}`.
- **Shift Handoff Briefings (`/api/ai/handoff`)**: Summarizes open escalations, SLA risks, and restock blockers into a Discord-ready handoff report for the incoming operator.
- **Rush-Hour Simulator**: Toggle live simulated Shopify orders, Discord tickets, and cross-channel follow-ups directly inside the browser with zero API setup.
- **Multi-Tenant Supabase Schema (`supabase/migrations/001_initial_schema.sql`)**: Full Postgres schema with Row Level Security (`is_workspace_member`), Realtime publication, and webhook security (`src/lib/webhook-security.ts`).
- **2-Way Discord Ticket Bridge (`bot/discord_bridge.py`)**: Lightweight `discord.py` worker forwarding `#ticket-*` channel messages to `/api/webhooks/discord`.

## Local Quickstart

```bash
cd shiftdesk
npm install
npm test
npm run dev
```

Open `http://localhost:3010` to launch the live 3-pane cockpit in Demo Mode.

## Production Setup (Optional)

1. Copy `.env.example` to `.env.local` and fill in your Supabase URL, keys, and optional `GEMINI_API_KEY`.
2. Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor.
3. Point Shopify `orders/create` and `orders/updated` webhooks to `/api/webhooks/shopify`.
4. Start the Discord ticket bridge:

```bash
cd bot
pip install -r requirements.txt
python3 discord_bridge.py
```
