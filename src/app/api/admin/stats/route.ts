import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      todayOrders,
      totalRevenue,
      pendingOrders,
      recentOrders,
      fulfilledOrders,
      allOrders,
    ] = await Promise.all([
      prisma.order.count({
        where: { createdAt: { gte: today } },
      }),
      prisma.order.aggregate({
        where: { status: { in: ["PROCESSING", "FULFILLED"] } },
        _sum: { amount: true },
      }),
      prisma.order.count({
        where: { status: "PENDING" },
      }),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          bundle: {
            include: { network: true },
          },
        },
      }),
      prisma.order.findMany({
        where: { status: "FULFILLED" },
        include: { bundle: true },
      }),
      prisma.order.findMany({
        where: { status: { in: ["PROCESSING", "FULFILLED"] } },
        include: {
          bundle: {
            include: { network: true },
          },
        },
      }),
    ]);

    // Calculate profit from fulfilled orders
    const profit = fulfilledOrders.reduce((acc, order) => {
      const cost = Number(order.bundle.costPrice);
      const revenue = Number(order.amount);
      return acc + (revenue - cost);
    }, 0);

    // Revenue by network
    const revenueByNetwork: Record<string, { name: string; color: string; revenue: number; orders: number }> = {};
    for (const order of allOrders) {
      const network = order.bundle.network;
      if (!revenueByNetwork[network.id]) {
        revenueByNetwork[network.id] = {
          name: network.name,
          color: network.color,
          revenue: 0,
          orders: 0,
        };
      }
      revenueByNetwork[network.id].revenue += Number(order.amount);
      revenueByNetwork[network.id].orders += 1;
    }

    // Top bundles by order count
    const bundleStats: Record<string, { dataSize: string; network: string; color: string; count: number; revenue: number }> = {};
    for (const order of allOrders) {
      const key = order.bundleId;
      if (!bundleStats[key]) {
        bundleStats[key] = {
          dataSize: order.bundle.dataSize,
          network: order.bundle.network.name,
          color: order.bundle.network.color,
          count: 0,
          revenue: 0,
        };
      }
      bundleStats[key].count += 1;
      bundleStats[key].revenue += Number(order.amount);
    }
    const topBundles = Object.values(bundleStats)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Orders last 7 days
    const last7Days: { date: string; orders: number; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date();
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const dayOrders = allOrders.filter((o) => {
        const d = new Date(o.createdAt);
        return d >= dayStart && d <= dayEnd;
      });

      last7Days.push({
        date: dayStart.toLocaleDateString("en-GH", { weekday: "short", day: "numeric" }),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + Number(o.amount), 0),
      });
    }

    return NextResponse.json({
      todayOrders,
      totalRevenue: Number(totalRevenue._sum.amount ?? 0),
      pendingOrders,
      totalProfit: profit,
      recentOrders,
      revenueByNetwork: Object.values(revenueByNetwork),
      topBundles,
      ordersOverTime: last7Days,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
