import { NextResponse } from "next/server";
import { verifyShopifyHmac } from "@/lib/webhook-security";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const hmacHeader = request.headers.get("x-shopify-hmac-sha256");
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;

  if (secret && !verifyShopifyHmac(rawBody, hmacHeader, secret)) {
    return NextResponse.json({ error: "Invalid Shopify HMAC signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const externalOrderId = String(payload.id || "");
  const orderNumber = String(payload.name || `#${externalOrderId}`);
  if (!externalOrderId) {
    return NextResponse.json({ error: "Missing Shopify order id" }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      mode: "demo-dry-run",
      orderNumber,
      note: "Configure SUPABASE_SERVICE_ROLE_KEY to persist live Shopify webhooks.",
    });
  }

  const workspaceSlug = request.headers.get("x-shiftdesk-workspace") || "pixelvault-ops";
  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id")
    .eq("slug", workspaceSlug)
    .maybeSingle();

  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const lineItems = Array.isArray(payload.line_items)
    ? payload.line_items.map((item: Record<string, unknown>) => ({
        sku: String(item.sku || "SKU"),
        name: String(item.title || "Item"),
        quantity: Number(item.quantity || 1),
        unitPriceCents: Math.round(Number(item.price || 0) * 100),
      }))
    : [];

  const totalCents = Math.round(Number(payload.total_price || 0) * 100);
  const financialStatus = String(payload.financial_status || "paid");

  const { error } = await supabase.from("orders").upsert(
    {
      workspace_id: workspace.id,
      external_order_id: `shopify-${externalOrderId}`,
      order_number: orderNumber,
      payment_status: financialStatus === "refunded" ? "refunded" : "paid",
      fulfillment_state: "unclaimed",
      stock_tier: "normal",
      items: lineItems,
      total_cents: totalCents,
      currency: String(payload.currency || "USD"),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "workspace_id,external_order_id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, orderNumber });
}
