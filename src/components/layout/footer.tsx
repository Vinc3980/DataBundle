"use client";

import Link from "next/link";
import { Wifi, MessageCircle, Mail, Clock } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10" style={{ backgroundColor: "#0f172a" }}>
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20">
                <Wifi className="h-5 w-5 text-blue-400" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">DataGhana</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Fast, secure, and affordable mobile data bundles for all networks in Ghana. Top up instantly with Mobile Money.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-200"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">
                  Home
                </Link>
              </li>
              <li>
                <a href="#bundles" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">
                  Buy Bundle
                </a>
              </li>
              <li>
                <a href="#track" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">
                  Track Order
                </a>
              </li>
              <li>
                <a href="#faq" className="text-sm text-slate-400 hover:text-white transition-colors duration-200">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Support</h3>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <MessageCircle className="h-4 w-4 text-green-400 shrink-0" />
                WhatsApp: +233 24 000 0000
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <Mail className="h-4 w-4 text-blue-400 shrink-0" />
                support@dataghana.com
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <Clock className="h-4 w-4 text-purple-400 shrink-0" />
                24/7 Customer Support
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} DataGhana. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>Powered by MoMo</span>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold" style={{ color: "#fbbf24" }}>MTN</span>
              <span className="text-slate-600">·</span>
              <span className="font-semibold text-red-400">Telecel</span>
              <span className="text-slate-600">·</span>
              <span className="font-semibold text-blue-400">AirtelTigo</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
