import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bundleSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-log";
import { validateSession } from "@/lib/auth";

export async function GET() {
  try {
    const [bundles, networks] = await Promise.all([
      prisma.bundle.findMany({
        include: { network: true },
        orderBy: [{ network: { name: "asc" } }, { sellPrice: "asc" }],
      }),
      prisma.network.findMany(),
    ]);

    return NextResponse.json({ bundles, networks });
  } catch (error) {
    console.error("Error fetching bundles:", error);
    return NextResponse.json(
      { error: "Failed to fetch bundles" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = bundleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const bundle = await prisma.bundle.create({
      data: result.data,
      include: { network: true },
    });

    const token = request.cookies.get("admin_session")?.value;
    const admin = await validateSession(token);
    await logActivity({
      action: "CREATE",
      entity: "Bundle",
      entityId: bundle.id,
      details: `Created ${bundle.dataSize} bundle (${bundle.network.name}) — GH₵ ${Number(bundle.sellPrice).toFixed(2)}`,
      adminName: admin?.name || admin?.email,
    });

    return NextResponse.json({ bundle });
  } catch (error) {
    console.error("Error creating bundle:", error);
    return NextResponse.json(
      { error: "Failed to create bundle" },
      { status: 500 }
    );
  }
}
