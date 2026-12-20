"use client";

import { useState, useCallback, useTransition, useEffect } from "react";
import { useLocale } from "next-intl";
import { Category, Product, ProductVariant } from "@prisma/client";
import { motion } from "framer-motion";
import Image from "next/image";
import { Search, X, ChevronLeft, ChevronRight, Loader2, Tag } from "lucide-react";
import { Link, useRouter } from "../../../i18n/routing";
import ProductCard from "@/components/ProductCard";

type ProductWithDetails = Product & {
  category: Category;
  variants: ProductVariant[];
};

interface Props {
  initialProducts: ProductWithDetails[];
  categories: Category[];
  selectedCategory: Category | null | undefined;
  initialSearch: string;
  initialCategoryId: string;
  initialOnlyOffers: boolean;
  currentPage: number;
  totalPages: number;
}

export default function ProductsClient({ initialProducts, categories, selectedCategory, initialSearch, initialCategoryId, initialOnlyOffers, currentPage, totalPages }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const buildFilterUrl = useCallback((opts: { page?: number; categoryId?: string; onlyOffers?: boolean; q?: string }) => {
    const params = new URLSearchParams();
    if (opts.page) params.set("page", String(opts.page));
    if (opts.categoryId) params.set("category", opts.categoryId);
    if (opts.onlyOffers) params.set("offers", "true");
    if (opts.q) params.set("q", opts.q);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }, []);

  // Navigate via URL when search changes (debounced)
  useEffect(() => {
    // Skip the initial render / sync
    if (searchTerm === initialSearch) return;

    const timer = setTimeout(() => {
      const url = buildFilterUrl({
        page: 1,
        categoryId: initialCategoryId || undefined,
        onlyOffers: initialOnlyOffers,
        q: searchTerm || undefined,
      });
      startTransition(() => {
        router.replace(url as any);
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, initialCategoryId, initialOnlyOffers, initialSearch, buildFilterUrl, router]);

  // Category change handler - uses startTransition for instant feedback
  const handleCategoryChange = useCallback((catId?: string, onlyOffers = false) => {
    const url = buildFilterUrl({
      categoryId: catId,
      onlyOffers,
      q: searchTerm || undefined,
    });
    startTransition(() => {
      router.push(url as any);
    });
  }, [searchTerm, buildFilterUrl, router]);

  // Build page href for pagination
  const getPageHref = (page: number) =>
    buildFilterUrl({
      page,
      categoryId: initialCategoryId || undefined,
      onlyOffers: initialOnlyOffers,
      q: initialSearch || undefined,
    });

  return (
    <div className="space-y-12">
      {/* Search and Filter Section */}
      <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm transition-colors duration-300 relative z-20">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          
          <div className="relative w-full md:w-1/2">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-stone-400 dark:text-zinc-500">
              {isPending ? (
                <Loader2 size={20} className="animate-spin text-amber-600 dark:text-yellow-500" />
              ) : (
                <Search size={20} />
              )}
            </div>
            <input 
              type="text" 
              placeholder={locale === "ar" ? "ابحث عن منتجات، عطور، بخور..." : "Search for products..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-zinc-500 rounded-2xl py-3.5 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:focus:ring-yellow-500/50 transition-all text-sm font-medium"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute inset-y-0 right-4 flex items-center text-stone-400 hover:text-stone-700 dark:text-zinc-500 dark:hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <button
              onClick={() => handleCategoryChange(undefined, false)}
              className={`px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition-all duration-300 border text-sm cursor-pointer ${
                !initialCategoryId && !initialOnlyOffers
                  ? "bg-amber-500 text-black border-amber-500 dark:bg-yellow-500 dark:text-black dark:border-yellow-500 shadow-xs" 
                  : "bg-stone-100 text-stone-700 border-stone-200 hover:border-amber-400 dark:bg-zinc-950 dark:text-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-700"
              }`}
            >
              {locale === "ar" ? "الكل" : "All"}
            </button>
            <button
              onClick={() => handleCategoryChange(undefined, true)}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition-all duration-300 border text-sm cursor-pointer ${
                initialOnlyOffers && !initialCategoryId
                  ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white border-rose-500 shadow-xs" 
                  : "bg-rose-50 text-rose-700 border-rose-200 hover:border-rose-400 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-500/30 dark:hover:border-rose-400"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              {locale === "ar" ? "العروض" : "Offers"}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id, false)}
                className={`px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition-all duration-300 border text-sm cursor-pointer ${
                  initialCategoryId === cat.id 
                    ? "bg-amber-500 text-black border-amber-500 dark:bg-yellow-500 dark:text-black dark:border-yellow-500 shadow-xs" 
                    : "bg-stone-100 text-stone-700 border-stone-200 hover:border-amber-400 dark:bg-zinc-950 dark:text-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-700"
                }`}
              >
                {locale === "ar" ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
          
        </div>
      </div>

      {/* Category Description Section */}
      {selectedCategory && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex flex-col md:flex-row items-stretch shadow-sm transition-colors duration-300"
        >
          {selectedCategory.image && (
            <div className="relative w-full md:w-1/3 aspect-4/3 md:aspect-auto">
              <Image src={selectedCategory.image} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" alt="Category" />
              <div className="absolute inset-0 bg-linear-to-r from-white dark:from-zinc-900 via-transparent to-transparent md:bg-linear-to-l opacity-90" />
            </div>
          )}
          <div className="p-8 md:p-12 flex-1 flex flex-col justify-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-stone-900 dark:text-white mb-3 font-cairo">
              {locale === "ar" ? selectedCategory.nameAr : selectedCategory.nameEn}
            </h2>
            <p className="text-base md:text-lg text-stone-600 dark:text-zinc-400 leading-relaxed font-medium">
              {locale === "ar" ? ((selectedCategory as any).descriptionAr || "لا يوجد وصف متاح") : ((selectedCategory as any).descriptionEn || "No description available")}
            </p>
          </div>
        </motion.div>
      )}

      {/* Products Grid */}
      <div className="relative">
        {/* Loading overlay */}
        {isPending && (
          <div className="absolute inset-0 bg-[#faf8f5]/40 dark:bg-zinc-950/40 backdrop-blur-[1px] z-10 rounded-2xl flex items-center justify-center pointer-events-none">
            <Loader2 size={32} className="animate-spin text-amber-600 dark:text-yellow-500" />
          </div>
        )}

        {initialProducts.length === 0 && (
          <div className="w-full py-24 flex flex-col items-center justify-center text-stone-400 dark:text-zinc-500">
            <Search size={48} className="mb-4 opacity-50" />
            <h3 className="text-xl font-bold font-cairo">{locale === 'ar' ? 'لم يتم العثور على منتجات' : 'No products found'}</h3>
          </div>
        )}

        {initialProducts.length > 0 && (
          <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {initialProducts.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination UI */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-16 pb-12">
          {/* Previous Button */}
          {currentPage > 1 && (
            <Link 
              href={getPageHref(currentPage - 1) as any}
              className="flex items-center justify-center min-w-11 h-11 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-stone-800 dark:text-white hover:border-amber-500/60 dark:hover:border-yellow-500/50 hover:text-amber-600 dark:hover:text-yellow-500 transition-all font-bold group shadow-xs"
            >
              <ChevronLeft size={20} />
            </Link>
          )}

          {/* Page Numbers */}
          <div className="flex gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={getPageHref(p) as any}
                className={`flex items-center justify-center min-w-11 h-11 rounded-xl border font-bold transition-all ${
                  p === currentPage
                    ? "bg-amber-500 text-black border-amber-500 dark:bg-yellow-500 dark:text-black dark:border-yellow-500 shadow-sm"
                    : "bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-400 border-stone-200 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-zinc-600 hover:text-stone-900 dark:hover:text-white"
                }`}
              >
                {p}
              </Link>
            ))}
          </div>

          {/* Next Button */}
          {currentPage < totalPages && (
            <Link 
              href={getPageHref(currentPage + 1) as any}
              className="flex items-center justify-center min-w-11 h-11 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-stone-800 dark:text-white hover:border-amber-500/60 dark:hover:border-yellow-500/50 hover:text-amber-600 dark:hover:text-yellow-500 transition-all font-bold group shadow-xs"
            >
              <ChevronRight size={20} />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
