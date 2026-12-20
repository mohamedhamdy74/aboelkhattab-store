"use client";

import { useCart } from "@/store/useCart";
import { useCustomer } from "@/store/useCustomer";
import {
  submitOrderAndOpenWhatsApp,
  CheckoutCustomerData,
  PlaceOrderResult,
} from "@/lib/checkout";
import CustomerOrderFields from "@/components/CustomerOrderFields";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Truck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { useLocale } from "next-intl";
import { ShippingZoneItem } from "@/lib/shipping";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type DrawerStep = "cart" | "checkout" | "confirmed";

export default function CartSheet({ isOpen, onClose }: Props) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCart();
  const { profile, setProfile, setLastOrderNumber } = useCustomer();

  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<DrawerStep>("cart");
  const [shippingZones, setShippingZones] = useState<ShippingZoneItem[]>([]);
  const [loadingZones, setLoadingZones] = useState(false);
  const [formData, setFormData] = useState<CheckoutCustomerData>({
    name: "",
    phone: "",
    shippingZoneId: "",
    streetAddress: "",
    notes: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<PlaceOrderResult | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoadingZones(true);
    fetch("/api/shipping-zones")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.zones)) {
          setShippingZones(data.zones);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingZones(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    const validSavedZone =
      shippingZones.length === 0 ||
      shippingZones.some((z) => z.id === profile.shippingZoneId)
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

  if (!mounted) return null;

  const subtotal = getTotalPrice();
  const shippingCost = selectedZone ? selectedZone.price : 0;
  const finalTotal = subtotal + shippingCost;

  const hasSavedProfile = Boolean(
    profile.name.trim() && profile.phone.trim() && (profile.streetAddress || profile.address).trim()
  );

  const isFormValid = Boolean(
    formData.name.trim() &&
      formData.phone.trim() &&
      formData.shippingZoneId.trim() &&
      formData.streetAddress.trim()
  );

  const handleCloseDrawer = () => {
    onClose();
    setTimeout(() => {
      setStep("cart");
      setSubmitError(null);
      setConfirmedOrder(null);
    }, 250);
  };

  const handleCheckout = async () => {
    if (items.length === 0 || !isFormValid || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    // Save customer data locally so they don't need to re-enter it on next visits
    setProfile({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      shippingZoneId: formData.shippingZoneId,
      streetAddress: formData.streetAddress.trim(),
      address: formData.streetAddress.trim(),
    });

    try {
      const result = await submitOrderAndOpenWhatsApp({
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          nameAr: item.nameAr,
          nameEn: item.nameEn,
          sizeAr: item.sizeAr,
          sizeEn: item.sizeEn,
          price: item.price,
          quantity: item.quantity,
        })),
        customer: formData,
        isAr,
      });

      setLastOrderNumber(result.orderNumber);
      setConfirmedOrder(result);
      clearCart();
      setStep("confirmed");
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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseDrawer}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: isAr ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isAr ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={`fixed top-0 bottom-0 ${isAr ? "left-0" : "right-0"} w-full max-w-md bg-white dark:bg-zinc-950 border-x border-stone-200 dark:border-zinc-800 z-[101] shadow-2xl flex flex-col text-stone-900 dark:text-white transition-colors duration-300 font-cairo`}
          >
            {/* Header */}
            <div className="p-6 border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {step === "checkout" && (
                  <button
                    onClick={() => {
                      setStep("cart");
                      setSubmitError(null);
                    }}
                    aria-label="Back to cart"
                    className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-zinc-900 text-stone-600 dark:text-zinc-400 cursor-pointer"
                  >
                    {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
                  </button>
                )}
                <ShoppingBag className="text-amber-600 dark:text-yellow-500" />
                <h2 className="text-xl font-black text-stone-900 dark:text-white font-cairo">
                  {step === "confirmed"
                    ? isAr
                      ? "تم تسجيل الطلب"
                      : "Order Placed"
                    : step === "checkout"
                      ? isAr
                        ? "بيانات التوصيل"
                        : "Delivery Details"
                      : isAr
                        ? "سلة التسوق"
                        : "Shopping Cart"}
                </h2>
                {step === "cart" && (
                  <span className="bg-amber-500 dark:bg-yellow-500 text-black text-xs font-bold px-2 py-0.5 rounded-full">
                    {items.length}
                  </span>
                )}
              </div>
              <button
                onClick={handleCloseDrawer}
                aria-label="Close cart"
                className="p-2 hover:bg-stone-100 dark:hover:bg-zinc-900 rounded-full text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={22} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {step === "confirmed" && confirmedOrder ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-5 py-6">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={44} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-stone-500 dark:text-zinc-400 font-medium">
                      {isAr ? "رقم الطلب المميز" : "Unique Order Number"}
                    </p>
                    <p
                      dir="ltr"
                      className="text-2xl font-black tracking-wider text-amber-600 dark:text-yellow-400 font-mono bg-amber-500/10 border border-amber-500/20 rounded-2xl py-3 px-5 inline-block"
                    >
                      {confirmedOrder.orderNumber}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-500/20">
                    {isAr ? "حالة الطلب: تم الطلب" : "Status: Ordered"}
                  </div>
                  <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed max-w-xs">
                    {isAr
                      ? "تم تسجيل طلبك وحفظ بياناتك بنجاح وفتح واتساب لإرسال التفاصيل."
                      : "Your order and details were saved and WhatsApp was opened with your order details."}
                  </p>
                  <div className="w-full space-y-3 pt-2">
                    <a
                      href={confirmedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 bg-green-600 hover:bg-green-500 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 transition-all"
                    >
                      <MessageCircle size={20} />
                      {isAr ? "فتح محادثة واتساب" : "Open WhatsApp Chat"}
                    </a>
                    <button
                      onClick={handleCloseDrawer}
                      className="w-full py-3 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-stone-700 dark:text-zinc-200 font-bold rounded-2xl text-sm transition-colors cursor-pointer"
                    >
                      {isAr ? "متابعة التسوق" : "Continue Shopping"}
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-stone-100 dark:bg-zinc-900 flex items-center justify-center">
                    <ShoppingBag size={38} className="text-stone-400 dark:text-zinc-700" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-1 font-cairo">
                      {isAr ? "سلتك فارغة" : "Your cart is empty"}
                    </h3>
                    <p className="text-stone-500 dark:text-zinc-500 text-sm">
                      {isAr ? "أضف بعض العطور لتبدأ التسوق" : "Add some perfumes to start shopping"}
                    </p>
                  </div>
                  <button
                    onClick={handleCloseDrawer}
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 dark:bg-yellow-500 text-black font-bold rounded-xl text-sm transition-colors cursor-pointer font-cairo"
                  >
                    {isAr ? "تسوق الآن" : "Shop Now"}
                  </button>
                </div>
              ) : step === "checkout" ? (
                <div className="space-y-5">
                  {/* Compact Order Summary */}
                  <div className="bg-stone-50 dark:bg-zinc-900/50 border border-stone-200 dark:border-zinc-800 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-500 dark:text-zinc-400">
                      <span>
                        {isAr ? `عدد المنتجات: ${items.length}` : `Items: ${items.length}`}
                      </span>
                      <span className="text-amber-600 dark:text-yellow-500 text-sm font-black">
                        {getTotalPrice()} {isAr ? "جنيه" : "EGP"}
                      </span>
                    </div>
                  </div>

                  <CustomerOrderFields
                    formData={formData}
                    onChange={setFormData}
                    shippingZones={shippingZones}
                    loadingZones={loadingZones}
                    hasSavedProfile={hasSavedProfile}
                    isAr={isAr}
                  />

                  {submitError && (
                    <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
                      {submitError}
                    </div>
                  )}
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-3 bg-stone-50/70 dark:bg-zinc-900/40 rounded-2xl border border-stone-200/80 dark:border-zinc-800/80 group">
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 shrink-0">
                      <Image
                        src={item.image || "/images/img1.jpg"}
                        alt={isAr ? item.nameAr : item.nameEn}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-stone-900 dark:text-white font-bold text-sm line-clamp-1 font-cairo">
                            {isAr ? item.nameAr : item.nameEn}
                          </h4>
                          <button
                            onClick={() => removeItem(item.id)}
                            aria-label="Remove item"
                            className="text-stone-400 hover:text-red-600 dark:text-zinc-600 dark:hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-stone-500 dark:text-zinc-500 text-xs mt-1">
                          {isAr ? item.sizeAr : item.sizeEn}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-amber-600 dark:text-yellow-500 font-bold font-cairo">
                          {item.price * item.quantity} <span className="text-[10px] text-stone-500 dark:text-zinc-500 uppercase">{isAr ? "ج" : "EGP"}</span>
                        </span>
                        <div className="flex items-center bg-white dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800 shadow-xs">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-stone-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-yellow-500 transition-colors cursor-pointer"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-stone-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-stone-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-yellow-500 transition-colors cursor-pointer"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && step !== "confirmed" && (
              <div className="p-6 border-t border-stone-200 dark:border-zinc-800 bg-stone-50/80 dark:bg-zinc-900/30 space-y-3.5">
                {step === "checkout" ? (
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between text-stone-600 dark:text-zinc-400">
                      <span>{isAr ? "إجمالي المنتجات:" : "Subtotal:"}</span>
                      <span className="font-bold">{subtotal} {isAr ? "ج.م" : "EGP"}</span>
                    </div>
                    <div className="flex items-center justify-between text-stone-600 dark:text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <Truck size={14} className="text-amber-600 dark:text-yellow-500" />
                        {selectedZone
                          ? isAr
                            ? `الشحن (${selectedZone.nameAr}):`
                            : `Shipping (${selectedZone.nameEn}):`
                          : isAr
                            ? "الشحن:"
                            : "Shipping:"}
                      </span>
                      <span className="font-bold text-amber-600 dark:text-yellow-400">
                        {selectedZone
                          ? `${shippingCost} ${isAr ? "ج.م" : "EGP"}`
                          : isAr
                            ? "اختر المنطقة"
                            : "Select area"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-stone-200 dark:border-zinc-800">
                      <span className="text-stone-900 dark:text-white font-black font-cairo">
                        {isAr ? "الإجمالي النهائي:" : "Total:"}
                      </span>
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-cairo">
                        {finalTotal} <span className="text-sm font-bold text-stone-500 dark:text-zinc-500">{isAr ? "جنيه" : "EGP"}</span>
                      </span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-start gap-3">
                      <Truck size={16} className="text-amber-600 dark:text-yellow-500 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-amber-800 dark:text-yellow-500 font-medium">
                        {isAr
                          ? "سيتم حساب تكلفة الشحن تلقائياً عند اختيار منطقتك أو محافظتك في الخطوة التالية"
                          : "Shipping cost will be calculated automatically when you choose your area in the next step"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-600 dark:text-zinc-400 font-bold font-cairo">{isAr ? "إجمالي المنتجات:" : "Subtotal:"}</span>
                      <span className="text-2xl font-black text-stone-900 dark:text-white font-cairo">
                        {subtotal} <span className="text-sm font-bold text-stone-500 dark:text-zinc-500">{isAr ? "جنيه" : "EGP"}</span>
                      </span>
                    </div>
                  </>
                )}
                {step === "cart" ? (
                  <>
                    <button
                      onClick={() => setStep("checkout")}
                      className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-base rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-md shadow-amber-500/20 cursor-pointer font-cairo"
                    >
                      <MessageCircle size={20} />
                      {isAr ? "إتمام الطلب عبر واتساب" : "Checkout via WhatsApp"}
                    </button>
                    <button
                      onClick={clearCart}
                      className="w-full text-stone-400 hover:text-red-600 dark:text-zinc-500 dark:hover:text-red-500 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isAr ? "مسح السلة" : "Clear Cart"}
                    </button>
                  </>
                ) : (
                  <button
                    disabled={!isFormValid || isSubmitting}
                    onClick={handleCheckout}
                    className={`w-full py-4 font-black text-base rounded-2xl flex items-center justify-center gap-3 transition-all cursor-pointer font-cairo ${
                      isFormValid && !isSubmitting
                        ? "bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-600/20"
                        : "bg-stone-200 dark:bg-zinc-800 text-stone-400 dark:text-zinc-600 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : (
                      <MessageCircle size={20} />
                    )}
                    {isSubmitting
                      ? isAr
                        ? "جاري تسجيل الطلب..."
                        : "Placing Order..."
                      : isAr
                        ? "تأكيد وإرسال عبر واتساب"
                        : "Confirm & Send via WhatsApp"}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
