import { NextResponse } from "next/server";
import { verifyBridgeSecret } from "@/lib/webhook-security";
import { extractOrderNumber } from "@/lib/stitch";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const secret = process.env.DISCORD_BRIDGE_SECRET;
  const header = request.headers.get("x-shiftdesk-secret");

  if (secret && !verifyBridgeSecret(header, secret)) {
    return NextResponse.json({ error: "Unauthorized bridge secret" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const externalMessageId = String(body.external_message_id || "");
  const messageText = String(body.body || "").trim();
  const discordUserId = String(body.discord_user_id || "");

  if (!externalMessageId || !messageText || !discordUserId) {
    return NextResponse.json(
      { error: "Missing external_message_id, discord_user_id, or body" },
      { status: 400 }
    );
  }

  const detectedOrder = extractOrderNumber(messageText);
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return NextResponse.json({
      ok: true,
      mode: "demo-dry-run",
      externalMessageId,
      detectedOrder,
      note: "Configure SUPABASE_SERVICE_ROLE_KEY to persist live Discord bridge messages.",
    });
  }

  const workspaceSlug = request.headers.get("x-shiftdesk-workspace") || "pixelvault-ops";
  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id, sla_first_response_mins")
    .eq("slug", workspaceSlug)
    .maybeSingle();

  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  // Idempotency guard
  const { data: existingMsg } = await supabase
    .from("messages")
    .select("id, conversation_id")
    .eq("workspace_id", workspace.id)
    .eq("external_message_id", externalMessageId)
    .maybeSingle();

  if (existingMsg) {
    return NextResponse.json({
      ok: true,
      deduplicated: true,
      conversationId: existingMsg.conversation_id,
    });
  }

  // Find or create customer
  let { data: customer } = await supabase
    .from("customers")
    .select("id")
    .eq("workspace_id", workspace.id)
    .eq("discord_user_id", discordUserId)
    .maybeSingle();

  if (!customer) {
    const { data: created } = await supabase
      .from("customers")
      .insert({
        workspace_id: workspace.id,
        display_name: String(body.display_name || body.discord_username || "Discord Buyer"),
        discord_user_id: discordUserId,
        discord_username: String(body.discord_username || ""),
      })
      .select("id")
      .single();
    customer = created;
  }

  let linkedOrderId: string | null = null;
  if (detectedOrder) {
    const { data: order } = await supabase
      .from("orders")
      .select("id")
      .eq("workspace_id", workspace.id)
      .eq("order_number", detectedOrder)
      .maybeSingle();
    linkedOrderId = order?.id || null;
  }

  let { data: conversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("workspace_id", workspace.id)
    .eq("customer_id", customer?.id)
    .neq("status", "resolved")
    .order("last_message_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nowIso = new Date().toISOString();
  if (!conversation && customer) {
    const dueIso = new Date(
      Date.now() + (workspace.sla_first_response_mins || 15) * 60 * 1000
    ).toISOString();
    const { data: createdConv } = await supabase
      .from("conversations")
      .insert({
        workspace_id: workspace.id,
        customer_id: customer.id,
        linked_order_id: linkedOrderId,
        subject: detectedOrder
          ? `Order ${detectedOrder} Discord ticket`
          : `Discord #${String(body.channel_name || "ticket")}`,
        status: "open",
        priority: "normal",
        primary_channel: "discord",
        first_response_due_at: dueIso,
        last_message_at: nowIso,
      })
      .select("id")
      .single();
    conversation = createdConv;
  }

  if (!conversation) {
    return NextResponse.json({ error: "Could not resolve conversation" }, { status: 500 });
  }

  const { error: msgError } = await supabase.from("messages").insert({
    workspace_id: workspace.id,
    conversation_id: conversation.id,
    external_message_id: externalMessageId,
    channel: "discord",
    direction: "inbound",
    sender_name: String(body.display_name || body.discord_username || "Buyer"),
    sender_id: discordUserId,
    body: messageText,
    metadata: { channel_name: body.channel_name, channel_id: body.channel_id },
  });

  if (msgError) {
    return NextResponse.json({ error: msgError.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    conversationId: conversation.id,
    detectedOrder,
  });
}
