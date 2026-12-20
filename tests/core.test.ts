import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

import { createInitialDeskState } from "../src/lib/seed-data.ts";
import { extractOrderNumber, ingestInboundEvent } from "../src/lib/stitch.ts";
import { renderMacroTemplate } from "../src/lib/macros.ts";
import { buildLocalGroundedDraft, buildShiftHandoff } from "../src/lib/ai-context.ts";
import { verifyShopifyHmac, verifyBridgeSecret } from "../src/lib/webhook-security.ts";

test("extractOrderNumber parses hash and word-prefixed order IDs", () => {
  assert.equal(extractOrderNumber("Where is #4821?"), "#4821");
  assert.equal(extractOrderNumber("Checking on order 4824 please"), "#4824");
  assert.equal(extractOrderNumber("No order number here"), null);
});

test("ingestInboundEvent stitches cross-channel messages into existing open conversation and enforces idempotency", () => {
  const initial = createInitialDeskState();
  const sarahConvBefore = initial.conversations.find((c) => c.id === "conv-2");
  assert.ok(sarahConvBefore);
  assert.deepEqual(sarahConvBefore.channelsUsed, ["shopify_chat"]);

  // Sarah follows up on Discord referencing #4824
  const first = ingestInboundEvent(initial, {
    externalMessageId: "discord:sarah-999",
    channel: "discord",
    channelMeta: "#ticket-999",
    senderName: "Sarah Kim",
    discordUserId: "391048271645",
    discordUsername: "sarahk_gg",
    body: "Checking on #4824 from Discord too!",
  });

  assert.equal(first.deduplicated, false);
  assert.equal(first.stitchedIntoExisting, true);
  assert.equal(first.conversationId, "conv-2");

  const sarahConvAfter = first.state.conversations.find((c) => c.id === "conv-2");
  assert.ok(sarahConvAfter);
  assert.deepEqual(sarahConvAfter.channelsUsed, ["shopify_chat", "discord"]);

  // Re-delivering the exact same webhook payload must be idempotent
  const duplicate = ingestInboundEvent(first.state, {
    externalMessageId: "discord:sarah-999",
    channel: "discord",
    channelMeta: "#ticket-999",
    senderName: "Sarah Kim",
    discordUserId: "391048271645",
    body: "Checking on #4824 from Discord too!",
  });

  assert.equal(duplicate.deduplicated, true);
  assert.equal(duplicate.state.messages.length, first.state.messages.length);
});

test("renderMacroTemplate interpolates customer, order, handle, and fulfillment variables", () => {
  const state = createInitialDeskState();
  const customer = state.customers.find((c) => c.id === "cust-alex");
  const order = state.orders.find((o) => o.id === "ord-4821");
  const macro = state.macros.find((m) => m.shortcut === "/status");
  assert.ok(customer && order && macro);

  const rendered = renderMacroTemplate(macro.bodyTemplate, { customer, order });
  assert.match(rendered, /Alex/);
  assert.match(rendered, /#4821/);
  assert.match(rendered, /@alex_plays99/);
  assert.match(rendered, /restocking/i);
});

test("buildLocalGroundedDraft cites verified order facts and multi-channel merge", () => {
  const state = createInitialDeskState();
  const conversation = state.conversations.find((c) => c.id === "conv-1")!;
  const customer = state.customers.find((c) => c.id === conversation.customerId)!;
  const order = state.orders.find((o) => o.id === conversation.linkedOrderId)!;
  const messages = state.messages.filter((m) => m.conversationId === conversation.id);

  const result = buildLocalGroundedDraft({
    workspace: state.workspace,
    conversation,
    customer,
    order,
    messages,
  });

  assert.ok(result.draft.includes("#4821"));
  assert.ok(result.citedFacts.some((f) => f.includes("#4821")));
  assert.ok(result.citedFacts.some((f) => f.includes("Merged channels")));
});

test("buildShiftHandoff reports accurate queue metrics and restock blockers", () => {
  const state = createInitialDeskState();
  const handoff = buildShiftHandoff(state, "Peak US Evening", "John Kent");

  assert.equal(handoff.metrics.openCount, 4);
  assert.equal(handoff.metrics.restockBlockers, 1);
  assert.match(handoff.summaryMd, /#4821/);
  assert.match(handoff.summaryMd, /Chroma Vault Bundle/);
});

test("verifyShopifyHmac and verifyBridgeSecret validate cryptographic headers safely", () => {
  const secret = "shpss_test_secret_123";
  const body = JSON.stringify({ id: 994821, name: "#4821" });
  const validHmac = crypto
    .createHmac("sha256", secret)
    .update(body, "utf8")
    .digest("base64");

  assert.equal(verifyShopifyHmac(body, validHmac, secret), true);
  assert.equal(verifyShopifyHmac(body, "invalid_hmac", secret), false);
  assert.equal(verifyBridgeSecret("bridge-key-1", "bridge-key-1"), true);
  assert.equal(verifyBridgeSecret("bridge-key-1", "wrong-key"), false);
});
