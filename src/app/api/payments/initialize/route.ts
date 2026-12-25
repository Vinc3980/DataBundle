import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { initializePayment, generateReference } from "@/lib/paystack";
import { validateCustomerSession } from "@/lib/customer-auth";

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        bundle: { include: { network: true } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    if (order.status !== "PENDING") {
      return NextResponse.json(
        { error: "Order is not pending" },
        { status: 400 }
      );
    }

    // Check if logged-in customer and link order to userId
    const token = request.cookies.get("customer_session")?.value;
    const customer = await validateCustomerSession(token);

    if (customer && !order.userId) {
      await prisma.order.update({
        where: { id: orderId },
        data: { userId: customer.id },
      });
    }

    const reference = generateReference();

    // Update order with payment reference
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentReference: reference },
    });

    // Initialize Paystack payment
    const amountInPesewas = Number(order.bundle.sellPrice) * 100;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const payment = await initializePayment({
      email: `${order.customerPhone}@dataghana.com`,
      amount: amountInPesewas,
      reference,
      metadata: {
        orderId: order.id,
        customerPhone: order.customerPhone,
        bundleSize: order.bundle.dataSize,
        network: order.bundle.network.name,
        userId: customer?.id || null,
      },
      callback_url: `${baseUrl}/payment/callback`,
    });

    return NextResponse.json({
      authorization_url: payment.data.authorization_url,
      reference,
    });
  } catch (error) {
    console.error("Error initializing payment:", error);
    return NextResponse.json(
      { error: "Failed to initialize payment" },
      { status: 500 }
    );
  }
}
