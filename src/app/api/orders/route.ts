import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderSchema } from "@/lib/validations";
import { validateCustomerSession } from "@/lib/customer-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = orderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { bundleId, customerPhone } = result.data;

    // Check bundle exists and is active
    const bundle = await prisma.bundle.findUnique({
      where: { id: bundleId },
      include: { network: true },
    });

    if (!bundle || !bundle.isActive) {
      return NextResponse.json(
        { error: "Bundle not found or unavailable" },
        { status: 404 }
      );
    }

    // Check for logged-in customer
    const token = request.cookies.get("customer_session")?.value;
    const customer = await validateCustomerSession(token);

    // Create order with optional userId
    const order = await prisma.order.create({
      data: {
        customerPhone,
        bundleId,
        amount: bundle.sellPrice,
        userId: customer?.id || null,
      },
      include: {
        bundle: {
          include: { network: true },
        },
      },
    });

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get("phone");
    const userId = searchParams.get("userId");

    // Support userId-based lookup (for logged-in customers)
    if (userId) {
      const orders = await prisma.order.findMany({
        where: { userId },
        include: {
          bundle: {
            include: { network: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      return NextResponse.json({ orders });
    }

    // Fallback to phone-based lookup
    if (!phone) {
      return NextResponse.json(
        { error: "Phone number or userId is required" },
        { status: 400 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { customerPhone: phone },
      include: {
        bundle: {
          include: { network: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
