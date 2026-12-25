import { NextResponse } from "next/server";

interface OnboardingPayload {
  storeName?: string;
  email?: string;
  discordHandle?: string;
  plan?: string;
}

export async function POST(request: Request) {
  let body: OnboardingPayload;
  try {
    body = (await request.json()) as OnboardingPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const storeName = (body.storeName ?? "").trim();
  const email = (body.email ?? "").trim();
  const discordHandle = (body.discordHandle ?? "").trim();
  const plan = (body.plan ?? "").trim() || "One-time unlimited ($68.67)";

  if (!storeName || storeName.length < 2) {
    return NextResponse.json(
      { error: "Enter your store or brand name." },
      { status: 400 }
    );
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid work email address." },
      { status: 400 }
    );
  }

  if (!discordHandle || discordHandle.length < 2) {
    return NextResponse.json(
      { error: "Enter your Discord username so we can set up your workspace." },
      { status: 400 }
    );
  }

  const requestId = `SD-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  return NextResponse.json({
    ok: true,
    requestId,
    storeName,
    plan,
    message: `Onboarding request ${requestId} received for ${storeName} (${plan}). Invoice and setup link will be sent to ${email}.`,
  });
}
