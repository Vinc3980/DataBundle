"use client";

import { Suspense } from "react";
import PaymentCallbackContent from "./content";

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center" style={{ backgroundColor: "#0f172a" }}>
          <div className="text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-blue-500/20 mx-auto flex items-center justify-center animate-pulse">
              <div className="h-6 w-6 rounded-full bg-blue-400" />
            </div>
            <p className="text-slate-400">Loading...</p>
          </div>
        </div>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  );
}
