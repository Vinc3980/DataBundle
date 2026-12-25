import { NextRequest, NextResponse } from "next/server";
import { fulfillOrder } from "@/lib/fulfillment";
import { logActivity } from "@/lib/activity-log";
import { validateSession } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await fulfillOrder(id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      );
    }

    // Log the fulfillment
    const token = request.cookies.get("admin_session")?.value;
    const admin = await validateSession(token);
    await logActivity({
      action: "FULFILL",
      entity: "Order",
      entityId: id,
      details: result.message,
      adminName: admin?.name || admin?.email,
    });

    return NextResponse.json({ message: result.message });
  } catch (error) {
    console.error("Error fulfilling order:", error);
    return NextResponse.json(
      { error: "Failed to fulfill order" },
      { status: 500 }
    );
  }
}
