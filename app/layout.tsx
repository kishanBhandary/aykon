import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { PromoPopup } from "@/components/PromoPopup";
import { ScrollRevealInit } from "@/components/ScrollRevealInit";
import { CookieConsent } from "@/components/CookieConsent";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AYKON Foundation Trust (R) | One Earth • One Family • One Future",
  description:
    "Official digital platform of AYKON Foundation Trust (R) — Environmental stewardship, tree plantation, community welfare, and AYKON Academy.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-[#133124]">
        <LanguageProvider>
          <ScrollRevealInit />
          <PromoPopup />
          <CookieConsent />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
