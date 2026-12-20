"use client";

import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { ArrowRight, ArrowLeft, ChevronLeft, ChevronRight, Tag, Sparkles } from "lucide-react";
import { Link } from "../../../i18n/routing";
import { useState, useEffect } from "react";
import ProductCard, { ProductCardItem } from "@/components/ProductCard";

export default function OffersSection({ products }: { products: ProductCardItem[] }) {
  const t = useTranslations("home.offers");
  const locale = useLocale();
  const [index, setIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);

  useEffect(() => {
    let rafId: number;
    const handleResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (window.innerWidth < 640) setItemsPerView(2);
        else if (window.innerWidth < 1024) setItemsPerView(3);
        else setItemsPerView(4);
      });
    };
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerView));
  const safeIndex = Math.min(index, totalPages - 1);

  const nextSlide = () => setIndex((safeIndex + 1) % totalPages);
  const prevSlide = () => setIndex((safeIndex - 1 + totalPages) % totalPages);

  return (
    <section
      id="offers"
      className="py-16 sm:py-24 bg-gradient-to-b from-rose-50/60 via-[#faf8f5] to-[#faf8f5] dark:from-rose-950/15 dark:via-zinc-950 dark:to-zinc-950 relative overflow-hidden transition-colors duration-300 border-y border-rose-200/50 dark:border-rose-500/10"
    >
      {/* Background Decorative Blurs */}
      <div className="absolute top-0 left-1/4 w-80 h-80 bg-rose-500/10 dark:bg-rose-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-amber-500/10 dark:bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="mb-10 sm:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-600/10 to-amber-500/10 dark:from-rose-500/20 dark:to-amber-500/20 border border-rose-300/60 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-black mb-4 font-cairo">
              <Sparkles className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>{t("badge")}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-white mb-3 font-cairo tracking-tight">
              {t("title")}
            </h2>
            <p className="text-stone-600 dark:text-zinc-400 max-w-2xl mx-auto text-base sm:text-lg font-medium font-cairo">
              {t("subtitle")}
            </p>
            <div className="w-20 h-1.5 bg-gradient-to-r from-rose-600 to-amber-500 rounded-full mt-5 mx-auto" />
          </motion.div>
        </div>

        {products.length === 0 ? (
          <div className="max-w-xl mx-auto bg-white/80 dark:bg-zinc-900/60 border border-rose-200/70 dark:border-rose-500/20 rounded-3xl p-8 text-center shadow-xs">
            <Tag className="w-10 h-10 text-rose-500 mx-auto mb-3 opacity-80" />
            <p className="text-stone-600 dark:text-zinc-400 font-medium mb-5 font-cairo">
              {t("empty")}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition-colors font-cairo"
            >
              <span>{t("browseAll")}</span>
              {locale === "ar" ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
            </Link>
          </div>
        ) : (
          <>
            {/* Slider */}
            <div className="max-w-6xl mx-auto">
              <div className="relative overflow-clip py-2">
                <div className="-mx-1.5 sm:-mx-2.5">
                  <motion.div
                    animate={{ x: `-${safeIndex * 100}%` }}
                    transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
                    className="flex"
                    style={{ direction: "ltr" }}
                  >
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="flex-shrink-0 w-1/2 sm:w-1/3 lg:w-1/4 px-1.5 sm:px-2.5"
                      >
                        <ProductCard
                          product={product}
                          locale={locale}
                          currencyLabel={t("currency")}
                        />
                      </div>
                    ))}
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Navigation & View All CTA */}
            <div className="flex flex-col items-center gap-8 sm:gap-10 mt-8 sm:mt-12">
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-6" dir="ltr">
                  <button
                    onClick={prevSlide}
                    aria-label="Previous Slide"
                    className="p-3 sm:p-4 rounded-full bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/5 text-stone-800 dark:text-white hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white transition-all duration-300 shadow-md active:scale-95 group cursor-pointer"
                  >
                    <ChevronLeft size={22} className="group-hover:-translate-x-0.5 transition-transform" />
                  </button>
                  <div className="flex gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setIndex(i)}
                        aria-label={`Slide ${i + 1}`}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          safeIndex === i
                            ? "w-10 bg-gradient-to-r from-rose-600 to-amber-500 shadow-[0_0_8px_rgba(225,29,72,0.35)]"
                            : "w-2 bg-stone-300 dark:bg-white/10 hover:bg-stone-400 dark:hover:bg-white/30"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={nextSlide}
                    aria-label="Next Slide"
                    className="p-3 sm:p-4 rounded-full bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/5 text-stone-800 dark:text-white hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white transition-all duration-300 shadow-md active:scale-95 group cursor-pointer"
                  >
                    <ChevronRight size={22} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <Link
                  href="/products?offers=true"
                  className="flex items-center gap-3 px-9 py-4 rounded-full bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold transition-all duration-300 group shadow-md shadow-rose-600/20 cursor-pointer"
                >
                  <span className="font-cairo text-base tracking-tight">{t("viewAll")}</span>
                  {locale === "ar" ? (
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  ) : (
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  )}
                </Link>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
