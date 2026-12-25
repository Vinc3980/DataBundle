"use client";

import { Shield, Zap, Clock, Wifi } from "lucide-react";

const badges = [
  {
    icon: Shield,
    label: "Secure Payment",
    subLabel: "256-bit encryption",
    color: "#22c55e",
    glow: "0 0 20px rgba(34, 197, 94, 0.3)",
  },
  {
    icon: Zap,
    label: "Instant Delivery",
    subLabel: "Under 60 seconds",
    color: "#eab308",
    glow: "0 0 20px rgba(234, 179, 8, 0.3)",
  },
  {
    icon: Clock,
    label: "24/7 Service",
    subLabel: "Always available",
    color: "#3b82f6",
    glow: "0 0 20px rgba(59, 130, 246, 0.3)",
  },
  {
    icon: Wifi,
    label: "All Networks",
    subLabel: "MTN, Telecel, AT",
    color: "#a855f7",
    glow: "0 0 20px rgba(168, 85, 247, 0.3)",
  },
];

export function TrustBadges() {
  return (
    <section className="py-8" style={{ backgroundColor: "#0f172a" }}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 max-w-4xl mx-auto">
          {badges.map((badge) => (
            <div
              key={badge.label}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.08]"
            >
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${badge.color}15`, filter: `drop-shadow(${badge.glow})` }}
              >
                <badge.icon className="h-6 w-6" style={{ color: badge.color }} />
              </div>
              <div>
                <span className="block text-sm font-semibold text-white">{badge.label}</span>
                <span className="block text-xs text-slate-400 mt-0.5">{badge.subLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
