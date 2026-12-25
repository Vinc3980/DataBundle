"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone } from "lucide-react";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function PhoneInput({ value, onChange, error }: PhoneInputProps) {
  return (
    <div className="space-y-3">
      <Label htmlFor="phone" className="text-lg font-bold text-white">
        Recipient Phone Number
      </Label>
      <div className="relative">
        <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <Input
          id="phone"
          type="tel"
          placeholder="024 123 4567"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
          className="pl-12 text-lg h-14 rounded-xl border-2 border-white/10 bg-white/5 text-white placeholder:text-slate-500 focus:border-green-500 focus:ring-green-500/20 transition-all duration-200"
          maxLength={10}
        />
      </div>
      {error && (
        <p className="text-sm text-red-400 flex items-center gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-400" />
          {error}
        </p>
      )}
      <p className="text-xs text-slate-500">
        Data will be sent to this number instantly after payment
      </p>
    </div>
  );
}
