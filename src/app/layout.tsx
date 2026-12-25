import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { CustomerAuthProvider } from "@/components/providers/customer-auth";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DataGhana - Buy Data Bundles Instantly",
  description:
    "Purchase mobile data bundles for MTN, Telecel, and AirtelTigo in Ghana. Fast, secure, and affordable data top-ups via Mobile Money.",
  keywords: ["data bundle", "Ghana", "MTN", "Telecel", "AirtelTigo", "MoMo", "mobile data"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background">
        <CustomerAuthProvider>
          {children}
        </CustomerAuthProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
