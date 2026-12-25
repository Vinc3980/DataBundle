import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bundleSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-log";
import { validateSession } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = bundleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const bundle = await prisma.bundle.update({
      where: { id },
      data: result.data,
      include: { network: true },
    });

    // Log activity
    const token = request.cookies.get("admin_session")?.value;
    const admin = await validateSession(token);
    await logActivity({
      action: "UPDATE",
      entity: "Bundle",
      entityId: id,
      details: `Updated ${bundle.dataSize} bundle (${bundle.network.name}) — GH₵ ${Number(bundle.sellPrice).toFixed(2)}`,
      adminName: admin?.name || admin?.email,
    });

    return NextResponse.json({ bundle });
  } catch (error) {
    console.error("Error updating bundle:", error);
    return NextResponse.json(
      { error: "Failed to update bundle" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if bundle has orders
    const orderCount = await prisma.order.count({
      where: { bundleId: id },
    });

    if (orderCount > 0) {
      // Soft delete — deactivate instead
      const bundle = await prisma.bundle.update({
        where: { id },
        data: { isActive: false },
        include: { network: true },
      });

      const token = request.cookies.get("admin_session")?.value;
      const admin = await validateSession(token);
      await logActivity({
        action: "DEACTIVATE",
        entity: "Bundle",
        entityId: id,
        details: `Deactivated ${bundle.dataSize} bundle (${bundle.network.name}) — has ${orderCount} existing orders`,
        adminName: admin?.name || admin?.email,
      });

      return NextResponse.json({
        bundle,
        message: "Bundle deactivated (has existing orders)",
      });
    }

    // Hard delete — no orders exist
    const bundle = await prisma.bundle.findUnique({
      where: { id },
      include: { network: true },
    });

    await prisma.bundle.delete({ where: { id } });

    const token = request.cookies.get("admin_session")?.value;
    const admin = await validateSession(token);
    await logActivity({
      action: "DELETE",
      entity: "Bundle",
      entityId: id,
      details: `Deleted ${bundle?.dataSize} bundle (${bundle?.network?.name})`,
      adminName: admin?.name || admin?.email,
    });

    return NextResponse.json({ message: "Bundle deleted" });
  } catch (error) {
    console.error("Error deleting bundle:", error);
    return NextResponse.json(
      { error: "Failed to delete bundle" },
      { status: 500 }
    );
  }
}
