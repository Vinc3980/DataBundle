import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { walletTopUpSchema } from "@/lib/validations";
import { getWalletBalance } from "@/lib/fulfillment";
import { logActivity } from "@/lib/activity-log";
import { validateSession } from "@/lib/auth";

export async function GET() {
  try {
    const balance = await getWalletBalance();
    const topUps = await prisma.walletTopUp.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      balance,
      topUps,
    });
  } catch (error) {
    console.error("Error fetching wallet:", error);
    return NextResponse.json(
      { error: "Failed to fetch wallet" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = walletTopUpSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const topUp = await prisma.walletTopUp.create({
      data: result.data,
    });

    const token = request.cookies.get("admin_session")?.value;
    const admin = await validateSession(token);
    await logActivity({
      action: "TOP_UP",
      entity: "Wallet",
      entityId: topUp.id,
      details: `Wallet top-up GH₵ ${Number(topUp.amount).toFixed(2)}${topUp.note ? ` — ${topUp.note}` : ""}`,
      adminName: admin?.name || admin?.email,
    });

    return NextResponse.json({ topUp });
  } catch (error) {
    console.error("Error creating top-up:", error);
    return NextResponse.json(
      { error: "Failed to create top-up" },
      { status: 500 }
    );
  }
}
