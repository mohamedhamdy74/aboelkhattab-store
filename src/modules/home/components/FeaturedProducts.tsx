"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { ShoppingBag, ArrowRight, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "../../../i18n/routing";
import { useCart } from "@/store/useCart";
import { useState, useRef, useEffect } from "react";

import { Category, Product, ProductVariant } from "@prisma/client";

type ProductWithDetails = Product & {
  category: Category;
  variants: ProductVariant[];
};

export default function FeaturedProducts({ products }: { products: ProductWithDetails[] }) {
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
        if (window.innerWidth < 640) setItemsPerView(1);
        else if (window.innerWidth < 1024) setItemsPerView(2);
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

  const totalPages = Math.ceil(products.length / itemsPerView);

  const nextSlide = () => {
    setIndex((prev) => (prev + 1) % totalPages);
  };

  const prevSlide = () => {
    setIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  return (
    <section className="py-24 bg-[#faf8f5] dark:bg-zinc-950 relative overflow-hidden transition-colors duration-300" id="featured-products">
      {/* Background Decorative Blurs */}
      <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 dark:bg-yellow-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-400/10 dark:bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        
        <div className="mb-16">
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
        <div className="relative overflow-visible lg:overflow-clip -mx-4 px-4 h-full min-h-[500px]">
          <motion.div
            ref={containerRef}
            animate={{ x: `-${index * 100}%` }}
            transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
            className="flex gap-6 h-full"
            style={{ direction: 'ltr' }}
          >
            {products.map((product) => {
              const defaultVariant = product.variants.find(v => v.isDefault) || product.variants[0];
              return (
                <div 
                  key={product.id} 
                  className="flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]"
                >
                  <Link href={`/products/${product.id}` as any}>
                    <div
                      className="bg-white dark:bg-zinc-900/50 border border-stone-200 dark:border-white/5 rounded-3xl overflow-hidden group hover:border-amber-500/50 dark:hover:border-yellow-500/30 transition-all duration-300 shadow-md hover:shadow-xl h-full flex flex-col hover:-translate-y-2 cursor-pointer"
                    >
                      {/* Image Container */}
                      <div className="relative aspect-square overflow-hidden bg-stone-100 dark:bg-zinc-950">
                        <div className="absolute inset-0 bg-amber-500/5 dark:bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none" />
                        <Image 
                          src={product.image || "/images/img1.jpg"} 
                          alt={locale === "ar" ? product.nameAr : product.nameEn} 
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover group-hover:scale-108 transition-transform duration-700"
                        />
                        <div className="absolute top-4 left-4 z-20">
                          <span className="px-3.5 py-1.5 bg-[#faf8f5]/90 dark:bg-black/70 backdrop-blur-md text-amber-700 dark:text-yellow-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-amber-500/20 dark:border-yellow-500/20 shadow-xs">
                            {locale === "ar" ? product.category.nameAr : product.category.nameEn}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-1">
                        <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-3 font-cairo line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-yellow-400 transition-colors duration-200">
                          {locale === "ar" ? product.nameAr : product.nameEn}
                        </h3>
                        
                        <div className="flex items-center justify-between mt-auto pt-5 border-t border-stone-100 dark:border-white/5">
                          <div className="flex flex-col">
                            <span className="text-2xl font-black text-amber-600 dark:text-yellow-500 tracking-tight font-cairo">
                              {defaultVariant?.price || 0}
                              <span className="text-xs font-bold text-stone-500 dark:text-zinc-500 ms-1 uppercase">{t("currency")}</span>
                            </span>
                          </div>
                          <AddToCartButton product={product} variant={defaultVariant} />
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Navigation Controls */}
        <div className="flex flex-col items-center gap-10 mt-12">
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
                     index === i 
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

function AddToCartButton({ product, variant }: { product: any, variant: any }) {
  const addItem = useCart(state => state.addItem);
  
  return (
    <button 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({
          id: `${variant.id}-${product.id}`,
          productId: product.id,
          variantId: variant.id,
          nameAr: product.nameAr,
          nameEn: product.nameEn,
          sizeAr: variant.sizeAr,
          sizeEn: variant.sizeEn,
          image: product.image,
          price: variant.price,
          quantity: 1
        });
      }}
      aria-label="Add to cart"
      className="w-11 h-11 rounded-2xl bg-stone-100 dark:bg-zinc-800 hover:bg-amber-500 dark:hover:bg-yellow-500 flex items-center justify-center text-stone-800 dark:text-white hover:text-black dark:hover:text-black transition-all duration-200 border border-stone-200 dark:border-white/5 shadow-xs active:scale-90 cursor-pointer"
    >
      <ShoppingBag size={19} />
    </button>
  );
}

