"use client";

import Image from "next/image";
import { ShoppingBag, Tag } from "lucide-react";
import { Category, Product, ProductVariant } from "@prisma/client";
import { Link } from "@/i18n/routing";
import { useCart } from "@/store/useCart";

export type ProductCardItem = Product & {
  category: Category;
  variants: ProductVariant[];
};

interface ProductCardProps {
  product: ProductCardItem;
  locale: string;
  currencyLabel?: string;
}

/**
 * Shared compact product card used across Home sliders and the Products catalog.
 * Renders the offer badge and strikethrough old price whenever applicable.
 */
export default function ProductCard({
  product,
  locale,
  currencyLabel,
}: ProductCardProps) {
  const addItem = useCart((state) => state.addItem);
  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0];

  const isAr = locale === "ar";
  const price = defaultVariant?.price ?? 0;
  const oldPrice = defaultVariant?.oldPrice ?? null;
  const hasDiscount = oldPrice !== null && oldPrice > price;
  const showOfferBadge = product.isOffer || hasDiscount;
  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  const currency = currencyLabel ?? (isAr ? "ج.م" : "EGP");

  return (
    <Link href={`/products/${product.id}`}>
      <div
        className={`bg-white dark:bg-zinc-900/60 border rounded-2xl overflow-hidden group transition-all duration-300 shadow-sm hover:shadow-lg h-full flex flex-col hover:-translate-y-1 cursor-pointer ${
          showOfferBadge
            ? "border-rose-300/80 dark:border-rose-500/30 hover:border-rose-500 dark:hover:border-rose-400"
            : "border-stone-200 dark:border-white/5 hover:border-amber-500/50 dark:hover:border-yellow-500/30"
        }`}
      >
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-zinc-950">
          <div className="absolute inset-0 bg-amber-500/5 dark:bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none" />
          <Image
            src={product.image || "/images/img1.jpg"}
            alt={isAr ? product.nameAr : product.nameEn}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-108 transition-transform duration-700"
          />

          {/* Category Badge */}
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20">
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#faf8f5]/90 dark:bg-black/70 backdrop-blur-md text-amber-700 dark:text-yellow-400 text-[9px] sm:text-[10px] font-black uppercase tracking-wider rounded-full border border-amber-500/20 dark:border-yellow-500/20 shadow-xs">
              {isAr ? product.category.nameAr : product.category.nameEn}
            </span>
          </div>

          {/* Offer Badge */}
          {showOfferBadge && (
            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-gradient-to-r from-rose-600 to-amber-500 text-white text-[9px] sm:text-[10px] font-black rounded-full shadow-md shadow-rose-600/25">
                <Tag className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                {discountPercent > 0
                  ? isAr
                    ? `عرض -${discountPercent}%`
                    : `-${discountPercent}%`
                  : isAr
                    ? "عرض خاص"
                    : "Offer"}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-2.5 sm:p-4 flex flex-col flex-1">
          <h3 className="text-xs sm:text-base font-bold text-stone-900 dark:text-white mb-1.5 sm:mb-2.5 font-cairo line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-yellow-400 transition-colors duration-200">
            {isAr ? product.nameAr : product.nameEn}
          </h3>

          {defaultVariant && (
            <div className="flex items-center justify-between gap-2 mt-auto pt-2 sm:pt-3 border-t border-stone-100 dark:border-white/5">
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="text-sm sm:text-lg font-black text-amber-600 dark:text-yellow-500 tracking-tight font-cairo">
                  {price}
                  <span className="text-[10px] sm:text-xs font-bold text-stone-500 dark:text-zinc-500 ms-1 uppercase">
                    {currency}
                  </span>
                </span>
                {hasDiscount && (
                  <span className="text-[11px] sm:text-xs font-semibold text-stone-400 dark:text-zinc-500 line-through font-cairo">
                    {oldPrice} {currency}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addItem({
                    id: `${defaultVariant.id}-${product.id}`,
                    productId: product.id,
                    variantId: defaultVariant.id,
                    nameAr: product.nameAr,
                    nameEn: product.nameEn,
                    sizeAr: defaultVariant.sizeAr,
                    sizeEn: defaultVariant.sizeEn,
                    image: product.image,
                    price: defaultVariant.price,
                    quantity: 1,
                  });
                }}
                aria-label="Add to cart"
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-stone-100 dark:bg-zinc-800 hover:bg-amber-500 dark:hover:bg-yellow-500 flex items-center justify-center text-stone-800 dark:text-white hover:text-black dark:hover:text-black transition-all duration-200 border border-stone-200 dark:border-white/5 shadow-xs active:scale-90 cursor-pointer shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
