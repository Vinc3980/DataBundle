"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Wifi,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface Order {
  id: string;
  customerPhone: string;
  status: string;
  amount: number;
  createdAt: string;
  fulfilledAt: string | null;
  bundle: {
    dataSize: string;
    costPrice: number;
    network: { name: string; color: string };
  };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  async function fetchOrders() {
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      setOrders(data.orders);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  }

  const handleFulfill = async (orderId: string) => {
    setProcessingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/fulfill`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fulfill order");
      }

      toast.success("Order fulfilled successfully!");
      fetchOrders();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fulfill");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredOrders =
    statusFilter === "ALL"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const statusCounts = orders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Order Queue</h1>
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Order Queue</h1>
        <Button variant="outline" onClick={fetchOrders}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={statusFilter === "ALL" ? "default" : "outline"}
          onClick={() => setStatusFilter("ALL")}
        >
          All ({orders.length})
        </Button>
        <Button
          variant={statusFilter === "PENDING" ? "default" : "outline"}
          onClick={() => setStatusFilter("PENDING")}
        >
          <Clock className="mr-1 h-3 w-3" />
          Pending ({statusCounts.PENDING || 0})
        </Button>
        <Button
          variant={statusFilter === "PROCESSING" ? "default" : "outline"}
          onClick={() => setStatusFilter("PROCESSING")}
        >
          <Loader2 className="mr-1 h-3 w-3" />
          Processing ({statusCounts.PROCESSING || 0})
        </Button>
        <Button
          variant={statusFilter === "FULFILLED" ? "default" : "outline"}
          onClick={() => setStatusFilter("FULFILLED")}
        >
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Fulfilled ({statusCounts.FULFILLED || 0})
        </Button>
      </div>

      {/* Fulfillment Note */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium text-amber-800">Fulfillment Mode: Manual</p>
            <p className="text-amber-700 mt-0.5">
              Clicking &quot;Fulfill&quot; marks the order as delivered. To actually send data to customers,
              integrate an aggregator API (e.g. Hubtel) in <code className="bg-amber-100 px-1 rounded text-xs">src/lib/fulfillment.ts</code>.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              No orders found
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card key={order.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Wifi
                      className="h-8 w-8"
                      style={{ color: order.bundle.network.color }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {order.bundle.dataSize}
                        </span>
                        <Badge variant="outline">
                          {order.bundle.network.name}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {order.customerPhone}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleString("en-GH")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">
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
                      >
                        {order.status}
                      </Badge>
                    </div>
                    {(order.status === "PENDING" ||
                      order.status === "PROCESSING") && (
                      <Button
                        size="sm"
                        onClick={() => handleFulfill(order.id)}
                        disabled={processingId === order.id}
                      >
                        {processingId === order.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle2 className="mr-1 h-4 w-4" />
                            Fulfill
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
