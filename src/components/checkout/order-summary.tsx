"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Shield, Smartphone, Clock, Loader2, Zap } from "lucide-react";

interface OrderSummaryProps {
  networkName: string;
  networkColor: string;
  dataSize: string;
  validityDays: number;
  price: number;
  customerPhone: string;
  onPay: () => void;
  isProcessing: boolean;
}

export function OrderSummary({
  networkName,
  networkColor,
  dataSize,
  validityDays,
  price,
  customerPhone,
  onPay,
  isProcessing,
}: OrderSummaryProps) {
  return (
    <div className="space-y-4 animate-fade-in-up">
      <h2 className="text-xl font-bold text-white">Order Summary</h2>
      <Card className="border-2 border-white/10 bg-white/5 backdrop-blur-sm shadow-sm overflow-hidden">
        <CardContent className="p-0">
          {/* Network header */}
          <div className="px-5 py-3 flex items-center justify-between" style={{ backgroundColor: `${networkColor}15` }}>
            <span className="text-sm font-semibold" style={{ color: networkColor }}>{networkName}</span>
            <span className="text-xs text-slate-400">{dataSize} Bundle</span>
          </div>
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Data Bundle</span>
              <span className="font-bold text-white">{dataSize}</span>
            </div>
            <Separator className="bg-white/10" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Validity</span>
              <span className="font-medium text-white">{validityDays} days</span>
            </div>
            <Separator className="bg-white/10" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Recipient</span>
              <span className="font-medium text-white">{customerPhone}</span>
            </div>
            <Separator className="bg-white/10" />
            <div className="flex items-center justify-between pt-2">
              <span className="text-base font-bold text-white">Total</span>
              <span className="text-2xl font-black" style={{ color: networkColor }}>
                GH₵ {price.toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trust signals */}
      <div className="flex items-center justify-center gap-5 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-green-400" />
          <span>Secure</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Smartphone className="h-3.5 w-3.5 text-blue-400" />
          <span>MoMo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-purple-400" />
          <span>Instant</span>
        </div>
      </div>

      <Button
        onClick={onPay}
        disabled={isProcessing}
        className="btn-press w-full h-14 text-lg font-bold rounded-2xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200"
        style={{ backgroundColor: "#22c55e" }}
        size="lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Zap className="mr-2 h-5 w-5" />
            Pay GH₵ {price.toFixed(2)} with MoMo
          </>
        )}
      </Button>
    </div>
  );
}
