"use client";

import { useTranslations } from "next-intl";
import { MapPin, Clock, Phone, AlertTriangle, Truck } from "lucide-react";
import Image from "next/image";
import { WHATSAPP_NUMBER } from "@/lib/checkout";

export default function Footer() {
  const t = useTranslations("home.footer");
  const year = new Date().getFullYear();

  return (
    <footer id="footer" className="bg-[#f4efe6] dark:bg-black text-stone-700 dark:text-gray-300 border-t border-stone-200 dark:border-white/10 relative overflow-hidden font-cairo transition-colors duration-300">
      {/* Decorative Blur */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[50%] h-[200px] bg-amber-500/10 dark:bg-yellow-600/5 blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="flex justify-center mb-16">
          <div className="flex flex-col items-center">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-amber-500/50 dark:border-yellow-500/50 mb-4 shadow-sm">
              <Image src="/images/logo.jpg" alt="Logo" fill sizes="96px" priority className="object-cover" />
            </div>
            <h3 className="text-2xl font-black text-amber-700 dark:text-yellow-500 mb-2 font-cairo">{t("title")}</h3>
            <p className="text-center text-stone-600 dark:text-gray-400 max-w-sm mb-6 leading-relaxed">{t("desc")}</p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a
                href="https://www.facebook.com/profile.php?id=100054711702647&mibextid=LQQJ4d"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-12 h-12 rounded-full bg-white dark:bg-white/5 border border-stone-300/80 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all duration-300 shadow-xs"
              >
                {/* Facebook SVG */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="w-12 h-12 rounded-full bg-white dark:bg-white/5 border border-stone-300/80 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-green-600 hover:text-white hover:border-green-600 transition-all duration-300 shadow-xs"
              >
                {/* WhatsApp SVG */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/aboelkhattab.perfumes?igsh=MW85bmhiMWhjcmNiZQ%3D%3D&utm_source=qr"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-12 h-12 rounded-full bg-white dark:bg-white/5 border border-stone-300/80 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 hover:text-white hover:border-pink-500 transition-all duration-300 shadow-xs"
              >
                {/* Instagram SVG */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@abuelkhattabperfumes?_r=1&_t=ZS-9640yi1wPzU"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="w-12 h-12 rounded-full bg-white dark:bg-white/5 border border-stone-300/80 dark:border-white/10 flex items-center justify-center text-stone-800 dark:text-white hover:bg-zinc-900 dark:hover:bg-white hover:text-white dark:hover:text-black hover:border-zinc-900 dark:hover:border-white transition-all duration-300 shadow-xs"
              >
                {/* TikTok SVG */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>

          </div>
        </div>

        <div className="mb-12">
          <h4 className="text-xl font-black text-stone-900 dark:text-white mb-8 border-b border-stone-300/70 dark:border-white/10 pb-4 inline-block font-cairo">
            {t("branchesTitle")}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(["b1", "b2", "b3", "b4"] as const).map((branchKey) => (
              <div
                key={branchKey}
                className="bg-white dark:bg-zinc-900/50 p-6 rounded-2xl border border-stone-200 dark:border-white/5 shadow-xs hover:border-amber-500/40 dark:hover:border-yellow-500/30 transition-colors"
              >
                <h5 className="font-bold text-stone-900 dark:text-white mb-4 text-base font-cairo">
                  {t(`branches.${branchKey}.name`)}
                </h5>
                <div className="space-y-3 text-sm text-stone-600 dark:text-gray-300">
                  <p className="flex items-start gap-2">
                    <MapPin size={16} className="text-amber-600 dark:text-yellow-500 shrink-0 mt-1" />
                    <span>{t(`branches.${branchKey}.address`)}</span>
                  </p>
                  {branchKey === "b3" && (
                    <p className="flex items-start gap-2">
                      <Phone size={16} className="text-rose-500 dark:text-rose-400 shrink-0 mt-1" />
                      <span dir="ltr">{t("branches.b3.phones")}</span>
                    </p>
                  )}
                  <div className="flex items-start gap-2">
                    <Clock size={16} className="text-cyan-600 dark:text-cyan-400 shrink-0 mt-1" />
                    <div className="whitespace-pre-line leading-relaxed">
                      <span className="font-semibold text-stone-800 dark:text-gray-200">{t("hours")}</span>
                      {"\n"}
                      {t(`branches.${branchKey}.time`)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping Policy and Notice */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <div className="bg-white dark:bg-zinc-900/80 border border-stone-200 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-yellow-500 shrink-0">
              <Truck size={24} />
            </div>
            <div>
              <h5 className="font-bold text-stone-900 dark:text-white mb-1 font-cairo">{t("shippingPolicy.title")}</h5>
              <p className="text-sm text-stone-600 dark:text-gray-400 leading-relaxed">{t("shippingPolicy.desc")}</p>
            </div>
          </div>

          <div className="bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-500/20 p-6 rounded-2xl flex items-center gap-4 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-500 shrink-0">
              <AlertTriangle size={24} />
            </div>
            <p className="font-bold text-sm md:text-base font-cairo">{t("importantNotice")}</p>
          </div>
        </div>

        <div className="text-center pt-8 border-t border-stone-300/70 dark:border-white/10 text-sm text-stone-500 dark:text-gray-400">
          {t("rights", { year })}
        </div>
      </div>
    </footer>
  );
}
