import { NextResponse } from "next/server";
import { buildShiftHandoff } from "@/lib/ai-context";
import type { DeskState } from "@/lib/types";

interface HandoffRequestBody {
  state: DeskState;
  shiftLabel: string;
  agentName?: string;
  postToDiscord?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandoffRequestBody;
    if (!body?.state || !body?.shiftLabel) {
      return NextResponse.json(
        { error: "Missing state or shiftLabel" },
        { status: 400 }
      );
    }

    const handoff = buildShiftHandoff(
      body.state,
      body.shiftLabel.trim(),
      body.agentName || "John Kent"
    );

    const webhookUrl = process.env.DISCORD_HANDOFF_WEBHOOK_URL;
    if (body.postToDiscord && webhookUrl) {
      const discordRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: handoff.summaryMd.slice(0, 1950),
        }),
      });
      if (discordRes.ok) {
        handoff.postedToDiscord = true;
      }
    }

    return NextResponse.json(handoff);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to build shift handoff",
      },
      { status: 500 }
    );
  }
}
