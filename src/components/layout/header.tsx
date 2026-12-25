"use client";

import { useState } from "react";
import Link from "next/link";
import { useCustomerAuth } from "@/components/providers/customer-auth";
import { Wifi, Lock, User, LogOut, Loader2, Menu, X } from "lucide-react";

export function Header() {
  const { user, isLoading, logout } = useCustomerAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10" style={{ backgroundColor: "#0f172a" }}>
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20">
              <Wifi className="h-5 w-5 text-blue-400" style={{ filter: "drop-shadow(0 0 6px rgba(96, 165, 250, 0.6))" }} />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">DataGhana</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link href="/" className="px-3 py-2 text-sm text-slate-300 hover:text-white transition-all duration-200 rounded-lg hover:bg-white/5">
              Home
            </Link>
            <a href="#bundles" className="px-3 py-2 text-sm text-slate-300 hover:text-white transition-all duration-200 rounded-lg hover:bg-white/5">
              Buy Bundle
            </a>
            <a href="#track" className="px-3 py-2 text-sm text-slate-300 hover:text-white transition-all duration-200 rounded-lg hover:bg-white/5">
              Track Order
            </a>
            <a href="#support" className="px-3 py-2 text-sm text-slate-300 hover:text-white transition-all duration-200 rounded-lg hover:bg-white/5">
              Support
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-glow absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs text-green-400 font-medium">System Online</span>
            </div>

            {isLoading ? (
              <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center">
                <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
              </div>
            ) : user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-200"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{user.name || user.email.split("@")[0]}</span>
                </Link>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-slate-400 rounded-full hover:bg-white/5 hover:text-white transition-all duration-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-white rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-200"
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            <Link
              href="/admin/login"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-white rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-200"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white/5 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-3 space-y-1" style={{ backgroundColor: "#0f172a" }}>
            <Link href="/" className="block px-3 py-2 text-sm text-slate-300 hover:text-white rounded-lg hover:bg-white/5">
              Home
            </Link>
            <a href="#bundles" className="block px-3 py-2 text-sm text-slate-300 hover:text-white rounded-lg hover:bg-white/5">
              Buy Bundle
            </a>
            <a href="#track" className="block px-3 py-2 text-sm text-slate-300 hover:text-white rounded-lg hover:bg-white/5">
              Track Order
            </a>
            <Link href="/admin/login" className="block px-3 py-2 text-sm text-slate-300 hover:text-white rounded-lg hover:bg-white/5">
              Admin
            </Link>
          </div>
        )}
      </header>

      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </>
  );
}

function AuthModal({ onClose }: { onClose: () => void }) {
  const { login, register } = useCustomerAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let success = false;
    if (mode === "login") {
      success = await login(email, password);
    } else {
      success = await register(email, password, name, phone || undefined);
    }

    setIsSubmitting(false);
    if (success) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 p-6 shadow-2xl animate-fade-in-up" style={{ backgroundColor: "#1e293b" }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Mensah"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Phone Number (optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="024 123 4567"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                  maxLength={10}
                />
              </div>
            </>
          )}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-50 transition-all duration-200"
          >
            {isSubmitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-4">
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button onClick={() => setMode("register")} className="text-blue-400 hover:text-blue-300 font-medium">
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button onClick={() => setMode("login")} className="text-blue-400 hover:text-blue-300 font-medium">
                Sign In
              </button>
            </>
          )}
        </p>

        <p className="text-center text-xs text-slate-500 mt-3">
          Guest checkout is always available — sign in to track your orders.
        </p>
      </div>
    </div>
  );
}
