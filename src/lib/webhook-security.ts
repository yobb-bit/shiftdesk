import crypto from "node:crypto";

/**
 * Verifies Shopify HMAC-SHA256 webhook signature using constant-time comparison.
 */
export function verifyShopifyHmac(
  rawBody: string,
  hmacHeader: string | null | undefined,
  secret: string | null | undefined
): boolean {
  if (!hmacHeader || !secret) return false;

  const computed = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("base64");

  const expectedBuf = Buffer.from(computed, "utf8");
  const receivedBuf = Buffer.from(hmacHeader.trim(), "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Verifies shared bridge secret for the Discord worker webhook.
 */
export function verifyBridgeSecret(
  receivedHeader: string | null | undefined,
  expectedSecret: string | null | undefined
): boolean {
  if (!receivedHeader || !expectedSecret) return false;
  const a = Buffer.from(receivedHeader.trim(), "utf8");
  const b = Buffer.from(expectedSecret.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
