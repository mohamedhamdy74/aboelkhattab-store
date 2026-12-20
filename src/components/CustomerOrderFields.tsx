"use client";

import { useState, useMemo } from "react";
import { User, Phone, MapPin, MessageCircle, CheckCircle2, Truck, Globe2 } from "lucide-react";
import { CheckoutCustomerData } from "@/lib/checkout";
import { ShippingZoneItem, ShippingZoneType } from "@/lib/shipping";

interface CustomerOrderFieldsProps {
  formData: CheckoutCustomerData;
  onChange: (updated: CheckoutCustomerData) => void;
  shippingZones: ShippingZoneItem[];
  loadingZones?: boolean;
  hasSavedProfile?: boolean;
  isAr: boolean;
}

export default function CustomerOrderFields({
  formData,
  onChange,
  shippingZones,
  loadingZones = false,
  hasSavedProfile = false,
  isAr,
}: CustomerOrderFieldsProps) {
  const selectedZone = useMemo(
    () => shippingZones.find((z) => z.id === formData.shippingZoneId) || null,
    [shippingZones, formData.shippingZoneId]
  );

  const [scope, setScope] = useState<ShippingZoneType>(
    selectedZone?.type || "ASWAN_INTERNAL"
  );

  const activeScope = selectedZone ? selectedZone.type : scope;

  const zonesForScope = useMemo(
    () => shippingZones.filter((z) => z.type === activeScope),
    [shippingZones, activeScope]
  );

  const handleScopeChange = (nextScope: ShippingZoneType) => {
    setScope(nextScope);
    if (selectedZone && selectedZone.type !== nextScope) {
      onChange({ ...formData, shippingZoneId: "" });
    }
  };

  const updateField = (field: keyof CheckoutCustomerData, value: string) => {
    onChange({ ...formData, [field]: value });
  };

  return (
    <div className="space-y-4">
      {hasSavedProfile && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>
            {isAr
              ? "تم استرجاع بياناتك المحفوظة تلقائياً (يمكنك تعديلها إذا أردت)"
              : "Your saved details were loaded automatically (you can edit them anytime)"}
          </span>
        </div>
      )}

      {/* Name */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <User size={14} className="inline mr-1 ml-1" />
          {isAr ? "الاسم بالكامل" : "Full Name"} *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => updateField("name", e.target.value)}
          placeholder={isAr ? "اكتب اسمك هنا..." : "Enter your name..."}
          className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:focus:ring-yellow-500/50 transition-all placeholder:text-stone-400 dark:placeholder:text-zinc-600 text-sm font-medium"
        />
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <Phone size={14} className="inline mr-1 ml-1" />
          {isAr ? "رقم الهاتف" : "Phone Number"} *
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="01XXXXXXXXX"
          className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:focus:ring-yellow-500/50 transition-all placeholder:text-stone-400 dark:placeholder:text-zinc-600 text-sm font-medium"
          dir="ltr"
        />
      </div>

      {/* Shipping Scope Toggle */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <Truck size={14} className="inline mr-1 ml-1" />
          {isAr ? "نطاق التوصيل" : "Delivery Zone Type"} *
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleScopeChange("ASWAN_INTERNAL")}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeScope === "ASWAN_INTERNAL"
                ? "bg-amber-500 text-stone-950 border-amber-500 shadow-xs"
                : "bg-stone-50 dark:bg-zinc-950 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-amber-400"
            }`}
          >
            <MapPin size={15} />
            <span>{isAr ? "داخل أسوان" : "Inside Aswan"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleScopeChange("GOVERNORATE")}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeScope === "GOVERNORATE"
                ? "bg-amber-500 text-stone-950 border-amber-500 shadow-xs"
                : "bg-stone-50 dark:bg-zinc-950 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-amber-400"
            }`}
          >
            <Globe2 size={15} />
            <span>{isAr ? "محافظات (خارج أسوان)" : "Governorates"}</span>
          </button>
        </div>
      </div>

      {/* Zone / Governorate Select */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <MapPin size={14} className="inline mr-1 ml-1" />
          {activeScope === "ASWAN_INTERNAL"
            ? isAr
              ? "اختر المنطقة داخل أسوان"
              : "Select Area in Aswan"
            : isAr
              ? "اختر المحافظة / المنطقة"
              : "Select Governorate / Zone"}{" "}
          *
        </label>
        <select
          value={formData.shippingZoneId}
          onChange={(e) => updateField("shippingZoneId", e.target.value)}
          disabled={loadingZones}
          className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:focus:ring-yellow-500/50 transition-all text-sm font-bold cursor-pointer"
        >
          <option value="">
            {loadingZones
              ? isAr
                ? "جاري تحميل المناطق..."
                : "Loading areas..."
              : isAr
                ? "-- اختر المنطقة لحساب الشحن --"
                : "-- Select area to calculate shipping --"}
          </option>
          {zonesForScope.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {isAr ? zone.nameAr : zone.nameEn} — {zone.price}{" "}
              {isAr ? "ج.م" : "EGP"}
            </option>
          ))}
        </select>

        {selectedZone && (selectedZone.detailsAr || selectedZone.detailsEn) && (
          <p className="mt-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2 leading-relaxed">
            {isAr ? selectedZone.detailsAr : selectedZone.detailsEn || selectedZone.detailsAr}
          </p>
        )}
      </div>

      {/* Street / Building Details */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <MapPin size={14} className="inline mr-1 ml-1" />
          {isAr ? "تفاصيل العنوان (الشارع / علامة مميزة)" : "Street & Building Details"} *
        </label>
        <textarea
          value={formData.streetAddress}
          onChange={(e) => updateField("streetAddress", e.target.value)}
          rows={2}
          placeholder={
            isAr
              ? "اكتب اسم الشارع، رقم العمارة، أو أقرب علامة مميزة..."
              : "Street name, building number, landmark..."
          }
          className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:focus:ring-yellow-500/50 transition-all resize-none placeholder:text-stone-400 dark:placeholder:text-zinc-600 text-sm font-medium"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <MessageCircle size={14} className="inline mr-1 ml-1" />
          {isAr ? "ملاحظات (اختياري)" : "Notes (Optional)"}
        </label>
        <textarea
          value={formData.notes || ""}
          onChange={(e) => updateField("notes", e.target.value)}
          rows={2}
          placeholder={
            isAr ? "أي تفاصيل إضافية..." : "Any additional details..."
          }
          className="w-full bg-stone-50 dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-white rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:focus:ring-yellow-500/50 transition-all resize-none placeholder:text-stone-400 dark:placeholder:text-zinc-600 text-sm font-medium"
        />
      </div>
    </div>
  );
}
