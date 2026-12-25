"use client";

import { cn } from "@/lib/utils";
import { Check, Wifi, Zap, Clock } from "lucide-react";

interface Bundle {
  id: string;
  dataSize: string;
  validityDays: number;
  sellPrice: number;
  costPrice: number;
}

interface BundleGridProps {
  bundles: Bundle[];
  selectedBundleId: string | null;
  onSelect: (bundleId: string) => void;
  networkColor: string;
}

const popularSizes = ["5GB", "10GB"];

export function BundleGrid({
  bundles,
  selectedBundleId,
  onSelect,
  networkColor,
}: BundleGridProps) {
  if (bundles.length === 0) {
    return (
      <div className="text-center py-16 space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 mx-auto border border-white/10">
          <Clock className="h-8 w-8 text-slate-400" />
        </div>
        <p className="text-slate-400 font-medium text-lg">No bundles available for this network right now</p>
        <p className="text-sm text-slate-500">Check back later or try another network</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-white tracking-tight">Choose Your Bundle</h2>
        <p className="text-base text-slate-400">Select the data package that fits your needs</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
        {bundles.map((bundle, index) => {
          const isSelected = selectedBundleId === bundle.id;
          const isPopular = popularSizes.includes(bundle.dataSize);

          return (
            <button
              key={bundle.id}
              onClick={() => onSelect(bundle.id)}
              className={cn(
                "btn-press animate-fade-in-up relative flex flex-col items-center rounded-2xl border-2 p-5 transition-all duration-300",
                "hover:-translate-y-1 hover:shadow-2xl",
                isSelected
                  ? "shadow-2xl ring-2 ring-offset-0"
                  : "border-white/10 shadow-md hover:shadow-xl hover:border-white/20"
              )}
              style={{
                backgroundColor: isSelected ? `${networkColor}18` : "rgba(255,255,255,0.04)",
                animationDelay: `${index * 60}ms`,
                borderColor: isSelected ? networkColor : undefined,
                ...(isSelected ? { "--tw-ring-color": networkColor } as React.CSSProperties : {}),
              }}
            >
              {/* Popular badge */}
              {isPopular && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black text-white shadow-lg whitespace-nowrap"
                  style={{
                    backgroundColor: networkColor,
                    boxShadow: `0 4px 14px ${networkColor}60`,
                  }}
                >
                  🔥 Popular
                </div>
              )}

              {/* Selected check */}
              {isSelected && (
                <div
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full text-white flex items-center justify-center shadow-md"
                  style={{ backgroundColor: networkColor }}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </div>
              )}

              {/* Data size */}
              <div
                className="text-4xl font-black mb-1 leading-none"
                style={{ color: networkColor }}
              >
                {bundle.dataSize}
              </div>

              {/* Validity */}
              <div className="flex items-center gap-1 text-xs text-slate-400 mb-4">
                <Clock className="h-3 w-3" />
                Valid {bundle.validityDays} days
              </div>

              {/* Price */}
              <div className="text-2xl font-black text-white mb-5">
                GH₵ {Number(bundle.sellPrice).toFixed(2)}
              </div>

              {/* Buy button */}
              <div
                className="w-full text-center rounded-xl py-3 text-sm font-bold text-white transition-all duration-200 flex items-center justify-center gap-2"
                style={{
                  backgroundColor: isSelected ? networkColor : `${networkColor}DD`,
                }}
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4" />
                    Selected
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Buy Now
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
