"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { TrustBadges } from "@/components/layout/trust-badges";
import { NetworkSelector } from "@/components/checkout/network-selector";
import { BundleGrid } from "@/components/checkout/bundle-grid";
import { PhoneInput } from "@/components/checkout/phone-input";
import { OrderSummary } from "@/components/checkout/order-summary";
import { phoneRegex } from "@/lib/validations";
import { Zap, Wifi, CheckCircle2, Clock, Signal } from "lucide-react";

interface Network {
  id: string;
  name: string;
  color: string;
}

interface Bundle {
  id: string;
  dataSize: string;
  validityDays: number;
  sellPrice: number;
  costPrice: number;
  networkId: string;
}

function SkeletonLoader() {
  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: "#0f172a" }}>
      <Header />
      <main className="flex-1">
        <div className="h-[520px] skeleton" />
        <div className="py-8" style={{ backgroundColor: "#0f172a" }}>
          <div className="container mx-auto px-4 max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-white/5 skeleton" />
            ))}
          </div>
        </div>
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-52 rounded-2xl bg-white/5 skeleton" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function WaveTop() {
  return (
    <div className="w-full leading-none" style={{ backgroundColor: "#0f172a" }}>
      <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto block" preserveAspectRatio="none">
        <path d="M0,0 L1440,0 L1440,40 Q1080,80 720,60 Q360,40 0,70 Z" fill="#0f172a" />
      </svg>
    </div>
  );
}

function WaveBottom() {
  return (
    <div className="w-full leading-none" style={{ backgroundColor: "#0f172a" }}>
      <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto block" preserveAspectRatio="none">
        <path d="M0,80 L1440,80 L1440,40 Q1080,0 720,20 Q360,40 0,10 Z" fill="#0f172a" />
      </svg>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [networks, setNetworks] = useState<Network[]>([]);
  const [allBundles, setAllBundles] = useState<Bundle[]>([]);
  const [selectedNetworkId, setSelectedNetworkId] = useState<string | null>(null);
  const [selectedBundleId, setSelectedBundleId] = useState<string | null>(null);
  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function fetchData() {
    try {
      setLoadError(null);
      setIsLoading(true);
      const res = await fetch("/api/networks");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setNetworks(data.networks || []);
      setAllBundles(data.bundles || []);
    } catch (err) {
      console.error("Failed to load networks:", err);
      setLoadError("Failed to load networks. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const selectedNetwork = networks.find((n) => n.id === selectedNetworkId);
  const filteredBundles = allBundles.filter(
    (b) => b.networkId === selectedNetworkId && b.isActive
  );
  const selectedBundle = allBundles.find((b) => b.id === selectedBundleId);

  const handleNetworkSelect = (networkId: string) => {
    setSelectedNetworkId(networkId);
    setSelectedBundleId(null);
  };

  const handlePay = async () => {
    if (!phoneRegex.test(customerPhone)) {
      setPhoneError("Enter a valid Ghana phone number (e.g. 0241234567)");
      return;
    }
    setPhoneError("");

    if (!selectedBundleId || !selectedBundle) {
      toast.error("Please select a bundle");
      return;
    }

    setIsProcessing(true);

    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bundleId: selectedBundleId,
          customerPhone,
        }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        throw new Error(orderData.error || "Failed to create order");
      }

      const payRes = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: orderData.order.id }),
      });

      const payData = await payRes.json();

      if (!payRes.ok) {
        throw new Error(payData.error || "Failed to initialize payment");
      }

      window.location.href = payData.authorization_url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col" style={{ backgroundColor: "#0f172a" }}>
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center space-y-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 border border-red-500/20 mx-auto">
              <Wifi className="h-8 w-8 text-red-400" />
            </div>
            <p className="text-slate-300 font-medium">{loadError}</p>
            <button
              onClick={fetchData}
              className="btn-press inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 transition-all duration-200"
            >
              <Wifi className="h-4 w-4" />
              Tap to Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* ═══════════ HERO SECTION ═══════════ */}
        <section
          className="relative min-h-[520px] flex items-center overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #3b0764 100%)",
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(56, 189, 248, 0.15) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute top-[15%] left-[10%] h-64 w-64 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(99, 102, 241, 0.06) 0%, transparent 70%)",
              animation: "float-orb-1 20s ease-in-out infinite",
            }}
          />
          <div
            className="absolute bottom-[10%] right-[15%] h-80 w-80 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(168, 85, 247, 0.06) 0%, transparent 70%)",
              animation: "float-orb-2 25s ease-in-out infinite",
            }}
          />
          <div
            className="absolute top-[50%] right-[30%] h-48 w-48 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%)",
              animation: "float-orb-3 18s ease-in-out infinite",
            }}
          />

          <div className="container mx-auto px-4 py-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-center">
              <div className="lg:col-span-3 space-y-6">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight">
                  Buy Data Bundles{" "}
                  <span
                    className="inline-block"
                    style={{
                      background: "linear-gradient(135deg, #ffffff 0%, #38bdf8 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Instantly
                  </span>
                </h1>
                <p className="text-lg text-slate-300 max-w-lg leading-relaxed">
                  Fast, secure, and affordable data top-ups for MTN, Telecel, and AirtelTigo.
                  Pay with Mobile Money — delivered in seconds.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="#bundles"
                    className="btn-press inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 hover:shadow-blue-600/40 transition-all duration-200"
                  >
                    <Zap className="h-4 w-4" />
                    Buy Bundle Now
                  </a>
                  <a
                    href="#networks"
                    className="btn-press inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition-all duration-200"
                  >
                    View All Packages
                  </a>
                </div>
              </div>

              <div className="lg:col-span-2 hidden lg:block">
                <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-6 space-y-5 shadow-2xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    <span className="text-xs font-semibold text-green-400 uppercase tracking-wider">Live Stats</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-2xl font-black text-white">1,240</p>
                      <p className="text-xs text-slate-400">bundles delivered today</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-2xl font-black text-white">45s</p>
                      <p className="text-xs text-slate-400">average delivery time</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Signal className="h-5 w-5 text-purple-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-2xl font-black text-white">3</p>
                      <p className="text-xs text-slate-400">networks covered</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════ TRUST BADGES ═══════════ */}
        <TrustBadges />

        {/* ═══════════ WAVE TOP ═══════════ */}
        <WaveTop />

        {/* ═══════════ NETWORK + BUNDLES ═══════════ */}
        <section
          id="bundles"
          className="relative py-16 overflow-hidden"
          style={{ background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)" }}
        >
          {/* Decorative background blobs */}
          <div
            className="absolute top-20 left-[10%] h-[300px] w-[300px] rounded-full pointer-events-none"
            style={{ backgroundColor: "rgba(234, 179, 8, 0.04)", filter: "blur(80px)" }}
          />
          <div
            className="absolute top-40 right-[15%] h-[280px] w-[280px] rounded-full pointer-events-none"
            style={{ backgroundColor: "rgba(239, 68, 68, 0.04)", filter: "blur(80px)" }}
          />
          <div
            className="absolute bottom-20 left-[40%] h-[320px] w-[320px] rounded-full pointer-events-none"
            style={{ backgroundColor: "rgba(59, 130, 246, 0.04)", filter: "blur(80px)" }}
          />

          <div className="container mx-auto px-4 relative z-10">
            <div className="mx-auto max-w-4xl space-y-12">
              <div id="networks">
                <NetworkSelector
                  networks={networks}
                  selectedNetworkId={selectedNetworkId}
                  onSelect={handleNetworkSelect}
                />
              </div>

              {selectedNetworkId && (
                <div id="bundle-grid" className="animate-fade-in-up">
                  <BundleGrid
                    bundles={filteredBundles}
                    selectedBundleId={selectedBundleId}
                    onSelect={setSelectedBundleId}
                    networkColor={selectedNetwork?.color || "#000"}
                  />
                </div>
              )}

              {selectedBundleId && (
                <div className="animate-fade-in-up mx-auto max-w-md">
                  <PhoneInput
                    value={customerPhone}
                    onChange={setCustomerPhone}
                    error={phoneError}
                  />
                </div>
              )}

              {selectedBundleId && customerPhone.length >= 10 && selectedBundle && selectedNetwork && (
                <div className="mx-auto max-w-md">
                  <OrderSummary
                    networkName={selectedNetwork.name}
                    networkColor={selectedNetwork.color}
                    dataSize={selectedBundle.dataSize}
                    validityDays={selectedBundle.validityDays}
                    price={Number(selectedBundle.sellPrice)}
                    customerPhone={customerPhone}
                    onPay={handlePay}
                    isProcessing={isProcessing}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ═══════════ WAVE BOTTOM ═══════════ */}
        <WaveBottom />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
