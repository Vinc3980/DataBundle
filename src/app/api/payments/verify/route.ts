import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPayment } from "@/lib/paystack";
import { fulfillOrder } from "@/lib/fulfillment";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");

    if (!reference) {
      return NextResponse.json(
        { error: "Reference is required" },
        { status: 400 }
      );
    }

    const payment = await verifyPayment(reference);

    if (payment.status && payment.data.status === "success") {
      const order = await prisma.order.findFirst({
        where: { paymentReference: reference },
        include: { bundle: { include: { network: true } } },
      });

      if (!order) {
        return NextResponse.json({
          status: "failed",
          message: "Order not found for this reference",
        });
      }

      // Update order to PROCESSING
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "PROCESSING",
          paymentMethod: "paystack_momo",
        },
      });

      // Attempt auto-fulfillment
      const fulfillment = await fulfillOrder(order.id);

      return NextResponse.json({
        status: "success",
        orderId: order.id,
        fulfilled: fulfillment.success,
      });
    }

    return NextResponse.json({
      status: "failed",
      message: payment.message,
    });
  } catch (error) {
    console.error("Error verifying payment:", error);
    return NextResponse.json(
      { error: "Failed to verify payment" },
      { status: 500 }
    );
  }
}
