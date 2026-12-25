"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowLeft,
  Wifi,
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
    validityDays: number;
    network: {
      name: string;
      color: string;
    };
  };
}

const statusConfig: Record<
  string,
  { icon: typeof Loader2; color: string; label: string; bgColor: string }
> = {
  PENDING: {
    icon: Clock,
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    label: "Pending",
  },
  PROCESSING: {
    icon: Loader2,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    label: "Processing",
  },
  FULFILLED: {
    icon: CheckCircle2,
    color: "text-green-600",
    bgColor: "bg-green-50",
    label: "Delivered",
  },
  FAILED: {
    icon: XCircle,
    color: "text-red-600",
    bgColor: "bg-red-50",
    label: "Failed",
  },
};

export default function OrderStatusPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${params.id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Order not found");
        }

        setOrder(data.order);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Order not found");
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrder();

    // Poll for updates every 5 seconds
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <XCircle className="h-16 w-16 mx-auto text-red-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Order Not Found</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => router.push("/")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const status = statusConfig[order.status] || statusConfig.PENDING;
  const StatusIcon = status.icon;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mx-auto max-w-md space-y-6">
          <Button
            variant="ghost"
            onClick={() => router.push("/")}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Buy Another Bundle
          </Button>

          {/* Status Card */}
          <Card className={`border-2 ${status.bgColor}`}>
            <CardContent className="p-6 text-center space-y-4">
              <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${status.bgColor}`}>
                <StatusIcon
                  className={`h-10 w-10 ${status.color} ${
                    order.status === "PROCESSING" ? "animate-spin" : ""
                  }`}
                />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{status.label}</h2>
                <p className="text-muted-foreground mt-1">
                  {order.status === "PENDING" &&
                    "Waiting for payment confirmation..."}
                  {order.status === "PROCESSING" &&
                    "Your data bundle is being processed..."}
                  {order.status === "FULFILLED" &&
                    "Your data has been delivered successfully!"}
                  {order.status === "FAILED" &&
                    "Something went wrong. Please contact support."}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Wifi
                  className="h-6 w-6"
                  style={{ color: order.bundle.network.color }}
                />
                <div>
                  <p className="font-medium">{order.bundle.network.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.bundle.dataSize} · {order.bundle.validityDays} days
                  </p>
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Recipient</span>
                <span className="font-medium">{order.customerPhone}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">
                  GH₵ {Number(order.amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Order ID</span>
                <span className="font-mono text-xs">{order.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ordered</span>
                <span>
                  {new Date(order.createdAt).toLocaleString("en-GH")}
                </span>
              </div>
              {order.fulfilledAt && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivered</span>
                  <span>
                    {new Date(order.fulfilledAt).toLocaleString("en-GH")}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status Badge */}
          <div className="flex justify-center">
            <Badge
              variant={
                order.status === "FULFILLED"
                  ? "default"
                  : order.status === "FAILED"
                  ? "destructive"
                  : "secondary"
              }
            >
              {status.label}
            </Badge>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
