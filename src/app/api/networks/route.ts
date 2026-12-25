import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const networks = await prisma.network.findMany({
      include: {
        bundles: {
          where: { isActive: true },
          orderBy: { sellPrice: "asc" },
        },
      },
    });

    const bundles = networks.flatMap((n) => n.bundles);

    return NextResponse.json({
      networks: networks.map((n) => ({
        id: n.id,
        name: n.name,
        color: n.color,
        logo: n.logo,
      })),
      bundles,
    });
  } catch (error) {
    console.error("Error fetching networks:", error);
    return NextResponse.json(
      { error: "Failed to fetch networks" },
      { status: 500 }
    );
  }
}
