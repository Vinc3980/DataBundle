"use client";

import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "233240000000";
  const message = encodeURIComponent(
    "Hello! I need help with my data bundle purchase."
  );

  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-6 right-6 z-50 flex items-center gap-2"
      aria-label="Contact support on WhatsApp"
    >
      <span className="hidden sm:block rounded-full bg-gray-900 px-3 py-1.5 text-xs font-medium text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        Need help?
      </span>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg shadow-green-500/30 transition-all duration-200 hover:scale-110 hover:shadow-green-500/40 active:scale-95">
        <MessageCircle className="h-6 w-6" />
      </span>
    </a>
  );
}
