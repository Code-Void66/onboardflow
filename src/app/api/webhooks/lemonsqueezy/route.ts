import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-signature");
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

  if (!secret || !signature) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  try {
    const signatureBuffer = Buffer.from(signature, "utf8");
    const digestBuffer = Buffer.from(digest, "utf8");
    if (
      signatureBuffer.length !== digestBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, digestBuffer)
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const body = payload as {
    meta?: {
      event_name?: string;
      custom_data?: { workspace_id?: string };
    };
    data?: {
      attributes?: {
        status?: string;
        customer_id?: number | string;
      };
    };
  };

  const eventName = body.meta?.event_name;
  const workspaceId = body.meta?.custom_data?.workspace_id;
  const status = body.data?.attributes?.status;
  const customerIdRaw = body.data?.attributes?.customer_id;
  const lemonSqueezyCustomerId =
    customerIdRaw === undefined || customerIdRaw === null ? undefined : String(customerIdRaw);

  if (!workspaceId) {
    // Acknowledge to avoid retries for events we can't map.
    return NextResponse.json({ ok: true, ignored: "missing workspace_id" });
  }

  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: { id: true },
  });

  if (!workspace) {
    return NextResponse.json({ ok: true, ignored: "unknown workspace" });
  }

  const isActive =
    status === "active" || status === "on_trial" || status === "past_due";

  if (eventName === "subscription_created" || eventName === "subscription_updated") {
    if (isActive) {
      await prisma.workspace.update({
        where: { id: workspace.id },
        data: {
          plan: "PRO",
          ...(lemonSqueezyCustomerId ? { lemonSqueezyCustomerId } : {}),
        },
      });
    }
  } else if (eventName === "subscription_cancelled" || eventName === "subscription_expired") {
    await prisma.workspace.update({
      where: { id: workspace.id },
      data: { plan: "FREE" },
    });
  }

  return NextResponse.json({ ok: true });
}
