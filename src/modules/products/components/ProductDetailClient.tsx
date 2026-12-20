"use client";

import { useState, useEffect, useMemo } from "react";
import { useLocale } from "next-intl";
import { Category, Product, ProductVariant } from "@prisma/client";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Link } from "../../../i18n/routing";
import { useCart } from "@/store/useCart";
import { useCustomer } from "@/store/useCustomer";
import {
  submitOrderAndOpenWhatsApp,
  CheckoutCustomerData,
  PlaceOrderResult,
} from "@/lib/checkout";
import { ShippingZoneItem, ShippingZoneType } from "@/lib/shipping";
import CustomerOrderFields from "@/components/CustomerOrderFields";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  X,
  MessageCircle,
  Package,
  Truck,
  Shield,
  Loader2,
  Tag,
  MapPin,
  Globe2,
} from "lucide-react";

type ProductWithDetails = Product & {
  category: Category;
  variants: ProductVariant[];
};

export default function ProductDetailClient({
  product,
  shippingZones,
}: {
  product: ProductWithDetails;
  shippingZones: ShippingZoneItem[];
}) {
  const locale = useLocale();
  const isAr = locale === "ar";

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants.find((v) => v.isDefault) || product.variants[0]
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showOrderForm, setShowOrderForm] = useState(false);

  // All images: main + gallery
  const allImages = [product.image, ...product.images].filter(Boolean);

  // Customer saved profile & order form state
  const { profile, setProfile, setLastOrderNumber } = useCustomer();
  const [formData, setFormData] = useState<CheckoutCustomerData>({
    name: "",
    phone: "",
    shippingZoneId: "",
    streetAddress: "",
    notes: "",
  });
  const [previewScope, setPreviewScope] = useState<ShippingZoneType>("ASWAN_INTERNAL");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<PlaceOrderResult | null>(null);

  const hasSavedProfile = Boolean(
    profile.name.trim() && profile.phone.trim() && (profile.streetAddress || profile.address).trim()
  );

  // Hydrate form fields from saved customer profile automatically
  useEffect(() => {
    const validSavedZone = shippingZones.some((z) => z.id === profile.shippingZoneId)
      ? profile.shippingZoneId
      : "";
    setFormData((prev) => ({
      name: prev.name || profile.name || "",
      phone: prev.phone || profile.phone || "",
      shippingZoneId: prev.shippingZoneId || validSavedZone || "",
      streetAddress: prev.streetAddress || profile.streetAddress || profile.address || "",
      notes: prev.notes || "",
    }));
  }, [profile.name, profile.phone, profile.shippingZoneId, profile.streetAddress, profile.address, shippingZones]);

  const selectedZone = useMemo(
    () => shippingZones.find((z) => z.id === formData.shippingZoneId) || null,
    [shippingZones, formData.shippingZoneId]
  );

  const activePreviewScope = selectedZone ? selectedZone.type : previewScope;

  const aswanZones = useMemo(
    () => shippingZones.filter((z) => z.type === "ASWAN_INTERNAL"),
    [shippingZones]
  );
  const govZones = useMemo(
    () => shippingZones.filter((z) => z.type === "GOVERNORATE"),
    [shippingZones]
  );
  const minAswanPrice = useMemo(
    () => (aswanZones.length > 0 ? Math.min(...aswanZones.map((z) => z.price)) : null),
    [aswanZones]
  );
  const minGovPrice = useMemo(
    () => (govZones.length > 0 ? Math.min(...govZones.map((z) => z.price)) : null),
    [govZones]
  );
  const previewZones = activePreviewScope === "ASWAN_INTERNAL" ? aswanZones : govZones;

  const shippingCost = selectedZone ? selectedZone.price : 0;
  const totalWithShipping = selectedVariant.price + shippingCost;

  const handleCloseModal = () => {
    setShowOrderForm(false);
    setConfirmedOrder(null);
    setSubmitError(null);
  };

  const handleOrderSubmit = async () => {
    if (!isFormValid || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    // Save customer data locally so they don't re-enter it next time
    setProfile({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      shippingZoneId: formData.shippingZoneId,
      streetAddress: formData.streetAddress.trim(),
      address: formData.streetAddress.trim(),
    });

    try {
      const result = await submitOrderAndOpenWhatsApp({
        items: [
          {
            productId: product.id,
            variantId: selectedVariant.id,
            nameAr: product.nameAr,
            nameEn: product.nameEn,
            sizeAr: selectedVariant.sizeAr,
            sizeEn: selectedVariant.sizeEn,
            price: selectedVariant.price,
            quantity: 1,
          },
        ],
        customer: formData,
        isAr,
      });

      setLastOrderNumber(result.orderNumber);
      setConfirmedOrder(result);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isAr
            ? "حدث خطأ أثناء تسجيل الطلب، حاول مرة أخرى"
            : "Something went wrong while placing your order"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid =
    formData.name.trim() &&
    formData.phone.trim() &&
    formData.shippingZoneId.trim() &&
    formData.streetAddress.trim();

  const discount =
    selectedVariant.oldPrice
      ? Math.round(
        ((selectedVariant.oldPrice - selectedVariant.price) /
          selectedVariant.oldPrice) *
        100
      )
      : 0;

  return (
    <main className="min-h-dvh bg-[#faf8f5] dark:bg-zinc-950 pt-28 pb-16 transition-colors duration-300">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-stone-500 dark:text-zinc-500 mb-8 font-medium">
          <Link href="/" className="hover:text-amber-600 dark:hover:text-yellow-500 transition-colors">
            {isAr ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <Link
            href="/products"
            className="hover:text-amber-600 dark:hover:text-yellow-500 transition-colors"
          >
            {isAr ? "المنتجات" : "Products"}
          </Link>
          <span>/</span>
          <Link
            href={`/products?category=${product.categoryId}` as any}
            className="hover:text-amber-600 dark:hover:text-yellow-500 transition-colors"
          >
            {isAr ? product.category.nameAr : product.category.nameEn}
          </Link>
          <span>/</span>
          <span className="text-amber-600 dark:text-yellow-500 font-bold">
            {isAr ? product.nameAr : product.nameEn}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* ============ LEFT: Image Gallery ============ */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Main Image */}
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 shadow-md mb-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentImageIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full relative"
                >
                  <Image
                    src={allImages[currentImageIndex] || "/images/img1.jpg"}
                    alt={isAr ? product.nameAr : product.nameEn}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {/* Discount Badge */}
              {discount > 0 && (
                <div className="absolute top-4 left-4 z-10 bg-red-600 text-white text-xs font-black px-3.5 py-1.5 rounded-full shadow-sm">
                  -{discount}%
                </div>
              )}

              {/* Navigation Arrows */}
              {allImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setCurrentImageIndex(
                        (prev) =>
                          (prev - 1 + allImages.length) % allImages.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm border border-stone-200 dark:border-white/10 text-stone-800 dark:text-white flex items-center justify-center hover:bg-amber-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black transition-colors shadow-sm cursor-pointer"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() =>
                      setCurrentImageIndex(
                        (prev) => (prev + 1) % allImages.length
                      )
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm border border-stone-200 dark:border-white/10 text-stone-800 dark:text-white flex items-center justify-center hover:bg-amber-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black transition-colors shadow-sm cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all duration-300 cursor-pointer ${currentImageIndex === idx
                        ? "border-amber-500 ring-2 ring-amber-500/30 dark:border-yellow-500 dark:ring-yellow-500/30"
                        : "border-stone-200 dark:border-zinc-800 opacity-60 hover:opacity-100"
                      }`}
                  >
                    <Image
                      src={img!}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* ============ RIGHT: Product Info ============ */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col"
          >
            {/* Category & Offer Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Link
                href={`/products?category=${product.categoryId}` as any}
                className="inline-flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-yellow-400 bg-amber-500/10 dark:bg-yellow-500/10 px-4 py-1.5 rounded-full border border-amber-500/20 dark:border-yellow-500/20 w-fit hover:bg-amber-500/20 transition-colors shadow-xs"
              >
                {isAr ? product.category.nameAr : product.category.nameEn}
              </Link>
              {(product.isOffer || (selectedVariant.oldPrice !== null && selectedVariant.oldPrice > selectedVariant.price)) && (
                <span className="inline-flex items-center gap-1.5 text-sm font-black text-white bg-gradient-to-r from-rose-600 to-amber-500 px-4 py-1.5 rounded-full shadow-md shadow-rose-600/20">
                  <Tag size={15} />
                  {selectedVariant.oldPrice !== null && selectedVariant.oldPrice > selectedVariant.price
                    ? isAr
                      ? `عرض خاص -${Math.round(((selectedVariant.oldPrice - selectedVariant.price) / selectedVariant.oldPrice) * 100)}%`
                      : `Special Offer -${Math.round(((selectedVariant.oldPrice - selectedVariant.price) / selectedVariant.oldPrice) * 100)}%`
                    : isAr
                      ? "عرض خاص"
                      : "Special Offer"}
                </span>
              )}
            </div>

            {/* Product Name */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-stone-900 dark:text-white mb-5 leading-tight font-cairo">
              {isAr ? product.nameAr : product.nameEn}
            </h1>

            {/* Description */}
            {(product.descriptionAr || product.descriptionEn) && (
              <p className="text-stone-600 dark:text-zinc-400 text-base md:text-lg leading-relaxed mb-8 font-medium">
                {isAr
                  ? product.descriptionAr || product.descriptionEn
                  : product.descriptionEn || product.descriptionAr}
              </p>
            )}

            {/* Variants / Sizes */}
            <div className="mb-8">
              <h3 className="text-xs font-bold text-stone-500 dark:text-zinc-500 uppercase tracking-wider mb-3">
                {isAr ? "اختر الحجم" : "Select Size"}
              </h3>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-6 py-3 rounded-2xl font-bold transition-all duration-300 border text-sm cursor-pointer ${selectedVariant.id === variant.id
                        ? "bg-amber-500 text-black border-amber-500 dark:bg-yellow-500 dark:text-black dark:border-yellow-500 shadow-sm"
                        : "bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-zinc-600 shadow-xs"
                      }`}
                  >
                    {isAr ? variant.sizeAr : variant.sizeEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Price & Shipping Calculator */}
            <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-6 mb-8 shadow-sm transition-colors duration-300 space-y-4">
              <div className="flex items-end gap-4">
                <span className="text-4xl font-black text-amber-600 dark:text-yellow-500 font-cairo">
                  {selectedVariant.price}
                  <span className="text-base font-bold text-stone-500 dark:text-zinc-500 mr-2 ml-2">
                    {isAr ? "جنيه" : "EGP"}
                  </span>
                </span>
                {selectedVariant.oldPrice !== null && selectedVariant.oldPrice > selectedVariant.price && (
                  <span className="text-lg text-stone-400 dark:text-zinc-500 line-through font-cairo">
                    {selectedVariant.oldPrice} {isAr ? "جنيه" : "EGP"}
                  </span>
                )}
              </div>

              {/* Shipping Preview Box */}
              {shippingZones.length > 0 && (
                <div className="pt-4 border-t border-stone-100 dark:border-zinc-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-stone-700 dark:text-zinc-300">
                      <Truck size={15} className="text-amber-600 dark:text-yellow-500" />
                      {isAr ? "أسعار الشحن لهذا المنتج:" : "Shipping rates for this product:"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {minAswanPrice !== null && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                          {isAr ? `داخل أسوان: من ${minAswanPrice} ج` : `Aswan: from ${minAswanPrice} EGP`}
                        </span>
                      )}
                      {minGovPrice !== null && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                          {isAr ? `المحافظات: من ${minGovPrice} ج` : `Govs: from ${minGovPrice} EGP`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Scope switch + area select */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewScope("ASWAN_INTERNAL");
                        if (selectedZone && selectedZone.type !== "ASWAN_INTERNAL") {
                          setFormData((p) => ({ ...p, shippingZoneId: "" }));
                        }
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        activePreviewScope === "ASWAN_INTERNAL"
                          ? "bg-amber-500 text-stone-950 border-amber-500"
                          : "bg-stone-50 dark:bg-zinc-950 text-stone-600 dark:text-zinc-400 border-stone-200 dark:border-zinc-800"
                      }`}
                    >
                      <MapPin size={14} />
                      {isAr ? "داخل أسوان" : "Inside Aswan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewScope("GOVERNORATE");
                        if (selectedZone && selectedZone.type !== "GOVERNORATE") {
                          setFormData((p) => ({ ...p, shippingZoneId: "" }));
                        }
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        activePreviewScope === "GOVERNORATE"
                          ? "bg-amber-500 text-stone-950 border-amber-500"
                          : "bg-stone-50 dark:bg-zinc-950 text-stone-600 dark:text-zinc-400 border-stone-200 dark:border-zinc-800"
                      }`}
                    >
                      <Globe2 size={14} />
                      {isAr ? "محافظات (خارج أسوان)" : "Governorates"}
                    </button>
                  </div>

                  <select
                    value={formData.shippingZoneId}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, shippingZoneId: e.target.value }))
                    }
                    className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white rounded-xl py-2.5 px-3.5 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                  >
                    <option value="">
                      {isAr
                        ? "-- اختر منطقتك لحساب الإجمالي بالشحن --"
                        : "-- Select your area to see total with shipping --"}
                    </option>
                    {previewZones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {isAr ? zone.nameAr : zone.nameEn} — {zone.price} {isAr ? "ج.م" : "EGP"}
                      </option>
                    ))}
                  </select>

                  {selectedZone && (
                    <div className="rounded-2xl bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 p-3.5 space-y-1.5 text-xs">
                      {(selectedZone.detailsAr || selectedZone.detailsEn) && (
                        <p className="text-stone-500 dark:text-zinc-400">
                          {isAr
                            ? selectedZone.detailsAr
                            : selectedZone.detailsEn || selectedZone.detailsAr}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-stone-600 dark:text-zinc-300 font-bold">
                          {isAr ? "سعر الشحن للمنطقة:" : "Shipping Cost:"}
                        </span>
                        <span className="font-black text-amber-600 dark:text-yellow-400">
                          +{shippingCost} {isAr ? "ج.م" : "EGP"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-stone-200/70 dark:border-zinc-800 text-sm">
                        <span className="font-black text-stone-900 dark:text-white">
                          {isAr ? "الإجمالي شامل الشحن:" : "Total with Shipping:"}
                        </span>
                        <span className="font-black text-emerald-600 dark:text-emerald-400">
                          {totalWithShipping} {isAr ? "ج.م" : "EGP"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Buy Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowOrderForm(true)}
                className="flex-1 py-4.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-lg rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-md shadow-amber-500/20 cursor-pointer font-cairo"
              >
                <ShoppingBag size={22} />
                {isAr ? "اطلب الآن" : "Order Now"}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => useCart.getState().addItem({
                  id: `${selectedVariant.id}-${product.id}`,
                  productId: product.id,
                  variantId: selectedVariant.id,
                  nameAr: product.nameAr,
                  nameEn: product.nameEn,
                  sizeAr: selectedVariant.sizeAr,
                  sizeEn: selectedVariant.sizeEn,
                  image: product.image,
                  price: selectedVariant.price,
                  quantity: 1
                })}
                className="flex-1 py-4.5 bg-white dark:bg-zinc-900 hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-900 dark:text-white border border-stone-200 dark:border-zinc-800 font-bold text-lg rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-xs cursor-pointer font-cairo"
              >
                <ShoppingBag size={22} className="text-amber-600 dark:text-yellow-500" />
                {isAr ? "إضافة للسلة" : "Add to Cart"}
              </motion.button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-zinc-900/50 rounded-2xl border border-stone-200 dark:border-zinc-800/50 shadow-xs">
                <Package
                  size={24}
                  className="text-amber-600 dark:text-yellow-500 mb-2"
                />
                <span className="text-xs text-stone-700 dark:text-zinc-300 font-bold">
                  {isAr ? "منتج أصلي" : "Original"}
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-zinc-900/50 rounded-2xl border border-stone-200 dark:border-zinc-800/50 shadow-xs">
                <Truck
                  size={24}
                  className="text-amber-600 dark:text-yellow-500 mb-2"
                />
                <span className="text-xs text-stone-700 dark:text-zinc-300 font-bold">
                  {isAr ? "شحن لكل مصر" : "Nationwide"}
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-zinc-900/50 rounded-2xl border border-stone-200 dark:border-zinc-800/50 shadow-xs">
                <Shield
                  size={24}
                  className="text-amber-600 dark:text-yellow-500 mb-2"
                />
                <span className="text-xs text-stone-700 dark:text-zinc-300 font-bold">
                  {isAr ? "ضمان الجودة" : "Quality"}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ============ ORDER FORM MODAL ============ */}
      <AnimatePresence>
        {showOrderForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl transition-colors duration-300"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-stone-900 dark:text-white font-cairo">
                  {confirmedOrder
                    ? isAr
                      ? "تم تسجيل طلبك بنجاح"
                      : "Order Confirmed"
                    : isAr
                      ? "تأكيد الطلب"
                      : "Confirm Order"}
                </h2>
                <button
                  onClick={handleCloseModal}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 flex items-center justify-center text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {confirmedOrder ? (
                <div className="text-center space-y-5 py-2">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={36} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-stone-500 dark:text-zinc-400 font-medium">
                      {isAr ? "رقم الطلب المميز الخاص بك" : "Your Unique Order Number"}
                    </p>
                    <p
                      dir="ltr"
                      className="text-2xl font-black tracking-wider text-amber-600 dark:text-yellow-400 font-mono bg-amber-500/10 border border-amber-500/20 rounded-2xl py-3 px-4 inline-block"
                    >
                      {confirmedOrder.orderNumber}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-500/20">
                    {isAr ? "حالة الطلب: تم الطلب" : "Status: Ordered"}
                  </div>
                  <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                    {isAr
                      ? "تم حفظ طلبك وبياناتك بنجاح وفتح محادثة الواتساب. إذا لم يفتح واتساب تلقائياً يمكنك الضغط بالأسفل."
                      : "Your order and details are saved and WhatsApp was opened. If it didn't open automatically, click below."}
                  </p>
                  <div className="flex flex-col gap-3 pt-2">
                    <a
                      href={confirmedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 rounded-2xl font-black text-base flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-600/20 transition-all font-cairo"
                    >
                      <MessageCircle size={20} />
                      {isAr ? "فتح محادثة واتساب" : "Open WhatsApp Chat"}
                    </a>
                    <button
                      onClick={handleCloseModal}
                      className="w-full py-3 rounded-2xl font-bold text-sm bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-stone-700 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      {isAr ? "إغلاق" : "Close"}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Order Summary */}
                  <div className="bg-stone-50 dark:bg-zinc-950 rounded-2xl p-4 mb-6 space-y-3 border border-stone-200 dark:border-zinc-800">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-stone-100 dark:bg-zinc-900">
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-stone-900 dark:text-white font-bold truncate font-cairo">
                          {isAr ? product.nameAr : product.nameEn}
                        </h4>
                        <p className="text-stone-500 dark:text-zinc-500 text-sm">
                          {isAr ? selectedVariant.sizeAr : selectedVariant.sizeEn}
                        </p>
                      </div>
                      <div className="text-amber-600 dark:text-yellow-500 font-black text-lg shrink-0 font-cairo">
                        {selectedVariant.price}{" "}
                        <span className="text-xs font-bold text-stone-500 dark:text-zinc-500">
                          {isAr ? "جنيه" : "EGP"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-200/70 dark:border-zinc-800 space-y-1.5 text-sm">
                      <div className="flex items-center justify-between text-stone-600 dark:text-zinc-400">
                        <span className="flex items-center gap-1.5">
                          <Truck size={15} className="text-amber-600 dark:text-yellow-500" />
                          {selectedZone
                            ? isAr
                              ? `الشحن (${selectedZone.nameAr})`
                              : `Shipping (${selectedZone.nameEn})`
                            : isAr
                              ? "الشحن"
                              : "Shipping"}
                        </span>
                        <span className="font-bold">
                          {selectedZone
                            ? `${shippingCost} ${isAr ? "جنيه" : "EGP"}`
                            : isAr
                              ? "اختر المنطقة بالأسفل"
                              : "Select area below"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-black text-base text-stone-900 dark:text-white pt-1">
                        <span>{isAr ? "الإجمالي النهائي:" : "Final Total:"}</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {totalWithShipping} {isAr ? "جنيه" : "EGP"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="mb-6">
                    <CustomerOrderFields
                      formData={formData}
                      onChange={setFormData}
                      shippingZones={shippingZones}
                      hasSavedProfile={hasSavedProfile}
                      isAr={isAr}
                    />
                  </div>

                  {submitError && (
                    <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400">
                      {submitError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: isFormValid && !isSubmitting ? 1.02 : 1 }}
                    whileTap={{ scale: isFormValid && !isSubmitting ? 0.98 : 1 }}
                    disabled={!isFormValid || isSubmitting}
                    onClick={handleOrderSubmit}
                    className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all cursor-pointer font-cairo ${isFormValid && !isSubmitting
                        ? "bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-600/20"
                        : "bg-stone-200 dark:bg-zinc-800 text-stone-400 dark:text-zinc-600 cursor-not-allowed"
                      }`}
                  >
                    {isSubmitting ? (
                      <Loader2 size={22} className="animate-spin" />
                    ) : (
                      <MessageCircle size={22} />
                    )}
                    {isSubmitting
                      ? isAr
                        ? "جاري تسجيل الطلب..."
                        : "Placing Order..."
                      : isAr
                        ? "تأكيد وإرسال عبر واتساب"
                        : "Confirm & Send via WhatsApp"}
                  </motion.button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
