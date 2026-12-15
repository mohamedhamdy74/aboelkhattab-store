"use client";

import { User, Phone, MapPin, MessageCircle, CheckCircle2 } from "lucide-react";
import { CheckoutCustomerData } from "@/lib/checkout";

interface CustomerOrderFieldsProps {
  formData: CheckoutCustomerData;
  onChange: (updated: CheckoutCustomerData) => void;
  hasSavedProfile?: boolean;
  isAr: boolean;
}

export default function CustomerOrderFields({
  formData,
  onChange,
  hasSavedProfile = false,
  isAr,
}: CustomerOrderFieldsProps) {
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

      {/* Address */}
      <div>
        <label className="block text-sm font-bold text-stone-700 dark:text-zinc-400 mb-2">
          <MapPin size={14} className="inline mr-1 ml-1" />
          {isAr ? "العنوان بالتفصيل" : "Delivery Address"} *
        </label>
        <textarea
          value={formData.address}
          onChange={(e) => updateField("address", e.target.value)}
          rows={2}
          placeholder={
            isAr ? "المحافظة، المدينة، الشارع..." : "Governorate, City, Street..."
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
