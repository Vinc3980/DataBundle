"use client";

import { cn } from "@/lib/utils";
import { Check, ArrowRight } from "lucide-react";

interface Network {
  id: string;
  name: string;
  color: string;
}

interface NetworkMeta {
  label: string;
  color: string;
  bgGradient: string;
  borderColor: string;
  tagline: string;
  bundleCount: number;
}

const networkMeta: Record<string, NetworkMeta> = {
  MTN: {
    label: "MTN",
    color: "#eab308",
    bgGradient: "linear-gradient(180deg, #fef9c3 0%, #fef3c7 100%)",
    borderColor: "#eab308",
    tagline: "Mobile Money & Data",
    bundleCount: 6,
  },
  Telecel: {
    label: "Telecel",
    color: "#ef4444",
    bgGradient: "linear-gradient(180deg, #fee2e2 0%, #fecaca 100%)",
    borderColor: "#ef4444",
    tagline: "Voice, Data & MoMo",
    bundleCount: 6,
  },
  AirtelTigo: {
    label: "AirtelTigo",
    color: "#3b82f6",
    bgGradient: "linear-gradient(180deg, #dbeafe 0%, #eff6ff 100%)",
    borderColor: "#3b82f6",
    tagline: "Data & AirtelTigo Money",
    bundleCount: 6,
  },
};

function MtnLogo() {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="#0f172a" stroke="#eab308" strokeWidth="3" />
      <text x="50" y="58" textAnchor="middle" fill="#eab308" fontSize="28" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="2">
        MTN
      </text>
    </svg>
  );
}

function TelecelLogo() {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="3" />
      {/* Stylized T */}
      <rect x="32" y="28" width="36" height="5" rx="2.5" fill="#dc2626" />
      <rect x="47.5" y="28" width="5" height="38" rx="2.5" fill="#dc2626" />
      <text x="50" y="78" textAnchor="middle" fill="#dc2626" fontSize="10" fontWeight="700" fontFamily="Arial, sans-serif" letterSpacing="0.5">
        telecel
      </text>
    </svg>
  );
}

function AirtelTigoLogo() {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="none" />
      {/* Left half - red */}
      <clipPath id="leftHalf">
        <rect x="4" y="4" width="46" height="92" />
      </clipPath>
      <circle cx="50" cy="50" r="46" fill="#dc2626" clipPath="url(#leftHalf)" />
      {/* Right half - blue */}
      <clipPath id="rightHalf">
        <rect x="50" y="4" width="46" height="92" />
      </clipPath>
      <circle cx="50" cy="50" r="46" fill="#2563eb" clipPath="url(#rightHalf)" />
      {/* Border */}
      <circle cx="50" cy="50" r="46" fill="none" stroke="#ffffff" strokeWidth="2" />
      <text x="50" y="58" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900" fontFamily="Arial, sans-serif">
        AT
      </text>
    </svg>
  );
}

const logos: Record<string, React.FC> = {
  MTN: MtnLogo,
  Telecel: TelecelLogo,
  AirtelTigo: AirtelTigoLogo,
};

interface NetworkSelectorProps {
  networks: Network[];
  selectedNetworkId: string | null;
  onSelect: (networkId: string) => void;
}

export function NetworkSelector({
  networks,
  selectedNetworkId,
  onSelect,
}: NetworkSelectorProps) {
  const handleSelect = (networkId: string) => {
    onSelect(networkId);
    setTimeout(() => {
      const el = document.getElementById("bundle-grid");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  if (networks.length === 0) {
    return (
      <div className="text-center py-16 space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 mx-auto border border-white/10">
          <span className="text-slate-400 text-2xl">📡</span>
        </div>
        <p className="text-slate-400 font-medium">No networks available right now</p>
        <p className="text-sm text-slate-500">Check back later for available networks</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <h2 className="text-4xl font-black text-white tracking-tight">Select Network</h2>
        <div className="mx-auto h-1 w-12 rounded-full bg-blue-500" />
        <p className="text-base text-slate-400">Choose your network to see available bundles</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {networks.map((network) => {
          const meta = networkMeta[network.name] || {
            label: network.name,
            color: network.color,
            bgGradient: `linear-gradient(180deg, ${network.color}25 0%, transparent 100%)`,
            borderColor: network.color,
            tagline: "Data & More",
            bundleCount: 6,
          };
          const isSelected = selectedNetworkId === network.id;
          const LogoComponent = logos[network.name];

          return (
            <button
              key={network.id}
              onClick={() => handleSelect(network.id)}
              className={cn(
                "btn-press group relative flex flex-col items-center rounded-2xl border-2 p-0 transition-all duration-300 overflow-hidden",
                "hover:scale-105 hover:shadow-2xl",
                isSelected
                  ? "shadow-2xl ring-2 ring-offset-0"
                  : "border-white/10 shadow-md hover:shadow-xl hover:border-white/20"
              )}
              style={{
                backgroundColor: isSelected ? `${meta.borderColor}15` : "rgba(255,255,255,0.03)",
                borderColor: isSelected ? meta.borderColor : undefined,
                ...(isSelected ? { "--tw-ring-color": meta.borderColor } as React.CSSProperties : {}),
              }}
            >
              {/* Top gradient area with logo */}
              <div
                className="w-full py-8 flex items-center justify-center"
                style={{ background: meta.bgGradient }}
              >
                <div className="transition-transform duration-300 group-hover:scale-110">
                  {LogoComponent ? (
                    <LogoComponent />
                  ) : (
                    <div
                      className="h-16 w-16 rounded-full flex items-center justify-center text-2xl font-black text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      {network.name.charAt(0)}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom text area */}
              <div className="w-full px-4 pb-5 pt-3 text-center space-y-1 bg-white/5">
                <h3 className="text-2xl font-black text-white">{meta.label}</h3>
                <p className="text-sm text-slate-400">{meta.tagline}</p>
                <p className="text-xs text-slate-500">{meta.bundleCount} bundles available</p>
              </div>

              {/* Select button */}
              <div
                className="w-full border-t border-white/10 py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 transition-all duration-200"
                style={{
                  backgroundColor: isSelected ? meta.borderColor : `${meta.borderColor}90`,
                }}
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4" />
                    Selected
                  </>
                ) : (
                  <>
                    View Bundles
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </div>

              {/* Selected checkmark badge */}
              {isSelected && (
                <div
                  className="absolute -top-2.5 -right-2.5 h-7 w-7 rounded-full text-white flex items-center justify-center shadow-lg z-10"
                  style={{ backgroundColor: meta.borderColor }}
                >
                  <Check className="h-4 w-4" strokeWidth={3} />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
