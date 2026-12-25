import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fulfillOrder } from "@/lib/fulfillment";
import crypto from "crypto";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

function verifyWebhookSignature(
  body: string,
  signature: string | null
): boolean {
  if (!signature || !PAYSTACK_SECRET_KEY) return false;

  const hash = crypto
    .createHmac("sha512", PAYSTACK_SECRET_KEY)
    .update(body)
    .digest("hex");

  return hash === signature;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!verifyWebhookSignature(body, signature)) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);

    if (event.event === "charge.success") {
      const { reference } = event.data;

      const order = await prisma.order.findFirst({
        where: { paymentReference: reference },
        include: { bundle: { include: { network: true } } },
      });

      if (order && order.status === "PENDING") {
        // Update to PROCESSING
        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: "PROCESSING",
            paymentMethod: event.data.channel || "paystack_momo",
          },
        });

        // Attempt auto-fulfillment
        await fulfillOrder(order.id);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
