"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useCustomerAuth } from "@/components/providers/customer-auth";
import { Loader2, Package, Clock, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";

interface Order {
  id: string;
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

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: { label: "Pending", color: "text-yellow-400", icon: <Clock className="h-4 w-4" /> },
  PROCESSING: { label: "Processing", color: "text-blue-400", icon: <Loader2 className="h-4 w-4 animate-spin" /> },
  COMPLETED: { label: "Completed", color: "text-green-400", icon: <CheckCircle2 className="h-4 w-4" /> },
  FAILED: { label: "Failed", color: "text-red-400", icon: <XCircle className="h-4 w-4" /> },
};

export default function AccountPage() {
  const { user, isLoading: authLoading } = useCustomerAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetch(`/api/orders?userId=${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          setOrders(data.orders || []);
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center" style={{ backgroundColor: "#0f172a" }}>
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: "#0f172a" }}>
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Store
          </button>

          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-black text-white">My Orders</h1>
              <p className="text-slate-400 mt-1">Track your data bundle purchases</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <span className="text-blue-400 font-bold text-sm">
                    {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium">{user.name || "Customer"}</p>
                  <p className="text-xs text-slate-400">{user.email}</p>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 text-blue-400 animate-spin" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 border border-white/10 mx-auto">
                  <Package className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-slate-400 font-medium">No orders yet</p>
                <p className="text-sm text-slate-500">Purchase a data bundle to see your order history</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const status = statusConfig[order.status] || statusConfig.PENDING;
                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-white/10 bg-white/5 p-4 hover:bg-white/8 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-lg font-black"
                              style={{ color: order.bundle.network.color }}
                            >
                              {order.bundle.dataSize}
                            </span>
                            <span className="text-xs text-slate-500">
                              {order.bundle.network.name}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {new Date(order.createdAt).toLocaleDateString("en-GH", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <div className={`flex items-center gap-1 ${status.color}`}>
                            {status.icon}
                            <span className="text-xs font-medium">{status.label}</span>
                          </div>
                          <p className="text-lg font-bold text-white">
                            GH₵ {Number(order.amount).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
