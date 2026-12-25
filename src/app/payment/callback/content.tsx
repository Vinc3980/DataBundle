"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Wifi,
} from "lucide-react";

export default function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"verifying" | "success" | "failed">("verifying");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const reference = searchParams.get("reference");
    const trxref = searchParams.get("trxref");

    if (!reference && !trxref) {
      setStatus("failed");
      setErrorMessage("No payment reference found");
      return;
    }

    async function verify() {
      try {
        const res = await fetch(`/api/payments/verify?reference=${reference || trxref}`);
        const data = await res.json();

        if (res.ok && data.status === "success") {
          setStatus("success");
          setOrderId(data.orderId);
        } else {
          setStatus("failed");
          setErrorMessage(data.message || "Payment verification failed");
        }
      } catch {
        setStatus("failed");
        setErrorMessage("Could not verify payment. Please contact support.");
      }
    }

    verify();
  }, [searchParams]);

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: "#0f172a" }}>
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <button
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Store
          </button>

          {status === "verifying" && (
            <Card className="border-white/10 bg-white/5">
              <CardContent className="p-8 text-center space-y-4">
                <Loader2 className="h-12 w-12 text-blue-400 animate-spin mx-auto" />
                <div>
                  <h2 className="text-xl font-bold text-white">Verifying Payment</h2>
                  <p className="text-slate-400 mt-1">Please wait while we confirm your payment...</p>
                </div>
              </CardContent>
            </Card>
          )}

          {status === "success" && (
            <Card className="border-green-500/30 bg-green-500/5">
              <CardContent className="p-8 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                  <CheckCircle2 className="h-10 w-10 text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Payment Successful!</h2>
                  <p className="text-slate-400 mt-1">
                    Your data bundle is being processed and will be delivered shortly.
                  </p>
                </div>
                <div className="flex gap-3 justify-center pt-2">
                  {orderId && (
                    <button
                      onClick={() => router.push(`/order/${orderId}`)}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500 transition-all"
                    >
                      <Wifi className="h-4 w-4" />
                      Track Order
                    </button>
                  )}
                  <button
                    onClick={() => router.push("/")}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition-all"
                  >
                    Buy Another
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {status === "failed" && (
            <Card className="border-red-500/30 bg-red-500/5">
              <CardContent className="p-8 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
                  <XCircle className="h-10 w-10 text-red-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Payment Failed</h2>
                  <p className="text-slate-400 mt-1">{errorMessage}</p>
                </div>
                <button
                  onClick={() => router.push("/")}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500 transition-all"
                >
                  Try Again
                </button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
