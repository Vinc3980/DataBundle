"use client";

import { useEffect, useState } from "react";
import { StatsCard } from "@/components/admin/stats-card";
import { RevenueByNetworkChart } from "@/components/admin/charts/revenue-by-network";
import { TopBundlesChart } from "@/components/admin/charts/top-bundles";
import { OrdersOverTimeChart } from "@/components/admin/charts/orders-over-time";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Clock,
  Wifi,
} from "lucide-react";

interface DashboardStats {
  todayOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  totalProfit: number;
  recentOrders: Array<{
    id: string;
    customerPhone: string;
    status: string;
    amount: number;
    createdAt: string;
    bundle: {
      dataSize: string;
      network: { name: string; color: string };
    };
  }>;
  revenueByNetwork: Array<{
    name: string;
    color: string;
    revenue: number;
    orders: number;
  }>;
  topBundles: Array<{
    dataSize: string;
    network: string;
    color: string;
    count: number;
    revenue: number;
  }>;
  ordersOverTime: Array<{
    date: string;
    orders: number;
    revenue: number;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/stats");
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Today's Orders"
          value={stats.todayOrders}
          icon={ShoppingCart}
          color="text-blue-600"
        />
        <StatsCard
          title="Total Revenue"
          value={`GH₵ ${stats.totalRevenue.toFixed(2)}`}
          icon={DollarSign}
          color="text-green-600"
        />
        <StatsCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon={Clock}
          color="text-yellow-600"
        />
        <StatsCard
          title="Total Profit"
          value={`GH₵ ${stats.totalProfit.toFixed(2)}`}
          icon={TrendingUp}
          color="text-purple-600"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders — Last 7 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <OrdersOverTimeChart data={stats.ordersOverTime} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue by Network</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueByNetworkChart data={stats.revenueByNetwork} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Selling Bundles</CardTitle>
          </CardHeader>
          <CardContent>
            <TopBundlesChart data={stats.topBundles} />
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No orders yet
              </p>
            ) : (
              <div className="space-y-3">
                {stats.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Wifi
                        className="h-5 w-5"
                        style={{ color: order.bundle.network.color }}
                      />
                      <div>
                        <p className="font-medium">
                          {order.bundle.dataSize} · {order.bundle.network.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {order.customerPhone}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        GH₵ {Number(order.amount).toFixed(2)}
                      </p>
                      <Badge
                        variant={
                          order.status === "FULFILLED"
                            ? "default"
                            : order.status === "FAILED"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
