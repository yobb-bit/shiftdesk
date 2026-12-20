import { NextResponse } from "next/server";
import { generateGroundedDraft } from "@/lib/ai-context";
import type { Conversation, Customer, Message, Order, Workspace } from "@/lib/types";

interface DraftRequestBody {
  workspace: Workspace;
  conversation: Conversation;
  customer: Customer;
  order?: Order;
  messages: Message[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as DraftRequestBody;
    if (!body?.workspace || !body?.conversation || !body?.customer) {
      return NextResponse.json(
        { error: "Missing required conversation context" },
        { status: 400 }
      );
    }

    const result = await generateGroundedDraft({
      workspace: body.workspace,
      conversation: body.conversation,
      customer: body.customer,
      order: body.order,
      messages: Array.isArray(body.messages) ? body.messages : [],
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to generate draft",
      },
      { status: 500 }
    );
  }
}
