"use client";

import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { ArrowRight, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "../../../i18n/routing";
import { useState, useRef, useEffect } from "react";
import ProductCard, { ProductCardItem } from "@/components/ProductCard";

export default function FeaturedProducts({ products }: { products: ProductCardItem[] }) {
  const t = useTranslations("home.featured");
  const locale = useLocale();
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Responsive items per view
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
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerView));
  const safeIndex = Math.min(index, totalPages - 1);

  const nextSlide = () => {
    setIndex((safeIndex + 1) % totalPages);
  };

  const prevSlide = () => {
    setIndex((safeIndex - 1 + totalPages) % totalPages);
  };

  return (
    <section className="py-16 sm:py-24 bg-[#faf8f5] dark:bg-zinc-950 relative overflow-hidden transition-colors duration-300" id="featured-products">
      {/* Background Decorative Blurs */}
      <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 dark:bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-400/10 dark:bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        
        <div className="mb-10 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-stone-900 dark:text-white mb-4 font-cairo tracking-tight">
              {t("title")}
            </h2>
            <p className="text-stone-600 dark:text-zinc-400 max-w-2xl mx-auto text-lg font-medium font-cairo">
              {t("subtitle")}
            </p>
            <div className="w-20 h-1.5 bg-amber-500 dark:bg-yellow-500 rounded-full mt-6 mx-auto" />
          </motion.div>
        </div>

        {/* Slider Window */}
        <div className="max-w-6xl mx-auto">
        <div className="relative overflow-clip py-2">
          <div className="-mx-1.5 sm:-mx-2.5">
            <motion.div
              ref={containerRef}
              animate={{ x: `-${safeIndex * 100}%` }}
              transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
              className="flex"
              style={{ direction: 'ltr' }}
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

        {/* Navigation Controls */}
        <div className="flex flex-col items-center gap-8 sm:gap-10 mt-8 sm:mt-12">
          <div className="flex items-center justify-center gap-6" dir="ltr">
            <button 
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="p-4 rounded-full bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/5 text-stone-800 dark:text-white hover:bg-amber-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black transition-all duration-300 shadow-md active:scale-95 group cursor-pointer"
            >
              <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div className="flex gap-2">
               {Array.from({ length: totalPages }).map((_, i) => (
                 <button 
                   key={i} 
                   onClick={() => setIndex(i)}
                   aria-label={`Slide ${i + 1}`}
                   className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                     safeIndex === i 
                       ? 'w-10 bg-amber-500 dark:bg-yellow-500 shadow-[0_0_8px_rgba(217,119,6,0.4)]' 
                       : 'w-2 bg-stone-300 dark:bg-white/10 hover:bg-stone-400 dark:hover:bg-white/30'
                   }`}
                 />
               ))}
            </div>
            <button 
              onClick={nextSlide}
              aria-label="Next Slide"
              className="p-4 rounded-full bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/5 text-stone-800 dark:text-white hover:bg-amber-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black transition-all duration-300 shadow-md active:scale-95 group cursor-pointer"
            >
              <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Footer CTA */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link 
              href="/products"
              className="flex items-center gap-3 px-9 py-4 rounded-full border-2 border-amber-600/40 hover:border-amber-600 dark:border-yellow-500/30 dark:hover:border-yellow-500 text-amber-700 hover:text-stone-950 hover:bg-amber-500 dark:text-yellow-400 dark:hover:text-black dark:hover:bg-yellow-500 font-bold transition-all duration-300 group shadow-sm cursor-pointer"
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

      </div>
    </section>
  );
}

