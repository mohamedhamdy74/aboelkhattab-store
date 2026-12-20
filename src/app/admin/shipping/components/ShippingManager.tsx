"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Truck,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Search,
  MapPin,
  Globe2,
  ToggleLeft,
  ToggleRight,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { ShippingZoneItem, ShippingZoneType } from "@/lib/shipping";
import {
  createShippingZone,
  updateShippingZone,
  toggleShippingZoneActive,
  deleteShippingZone,
  importDefaultShippingZones,
} from "../actions";

interface Props {
  initialZones: ShippingZoneItem[];
}

type FormState = {
  type: ShippingZoneType;
  nameAr: string;
  nameEn: string;
  detailsAr: string;
  detailsEn: string;
  price: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyForm = (type: ShippingZoneType = "GOVERNORATE"): FormState => ({
  type,
  nameAr: "",
  nameEn: "",
  detailsAr: "",
  detailsEn: "",
  price: "",
  sortOrder: "0",
  isActive: true,
});

export default function ShippingManager({ initialZones }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [filterType, setFilterType] = useState<"ALL" | ShippingZoneType>("ALL");
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const aswanCount = useMemo(
    () => initialZones.filter((z) => z.type === "ASWAN_INTERNAL").length,
    [initialZones]
  );
  const govCount = useMemo(
    () => initialZones.filter((z) => z.type === "GOVERNORATE").length,
    [initialZones]
  );

  const filteredZones = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialZones.filter((z) => {
      if (filterType !== "ALL" && z.type !== filterType) return false;
      if (!q) return true;
      return (
        z.nameAr.toLowerCase().includes(q) ||
        z.nameEn.toLowerCase().includes(q) ||
        (z.detailsAr || "").toLowerCase().includes(q) ||
        (z.detailsEn || "").toLowerCase().includes(q)
      );
    });
  }, [initialZones, filterType, search]);

  const openCreate = (defaultType: ShippingZoneType = "GOVERNORATE") => {
    setEditingId(null);
    setForm(emptyForm(defaultType));
    setError(null);
    setIsFormOpen(true);
  };

  const openEdit = (zone: ShippingZoneItem) => {
    setEditingId(zone.id);
    setForm({
      type: zone.type,
      nameAr: zone.nameAr,
      nameEn: zone.nameEn,
      detailsAr: zone.detailsAr || "",
      detailsEn: zone.detailsEn || "",
      price: String(zone.price),
      sortOrder: String(zone.sortOrder),
      isActive: zone.isActive,
    });
    setError(null);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        type: form.type,
        nameAr: form.nameAr,
        nameEn: form.nameEn,
        detailsAr: form.detailsAr,
        detailsEn: form.detailsEn,
        price: Number(form.price),
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };
      if (editingId) {
        await updateShippingZone(editingId, payload);
        setStatusMessage("تم تحديث بيانات الشحن بنجاح");
      } else {
        await createShippingZone(payload);
        setStatusMessage("تمت إضافة المنطقة/المحافظة بنجاح");
      }
      setIsFormOpen(false);
      setEditingId(null);
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (zone: ShippingZoneItem) => {
    startTransition(async () => {
      await toggleShippingZoneActive(zone.id, !zone.isActive);
      router.refresh();
    });
  };

  const handleDelete = (zone: ShippingZoneItem) => {
    if (!confirm(`هل أنت متأكد من حذف "${zone.nameAr}" نهائياً؟`)) return;
    startTransition(async () => {
      await deleteShippingZone(zone.id);
      setStatusMessage(`تم حذف "${zone.nameAr}"`);
      router.refresh();
    });
  };

  const handleImportDefaults = () => {
    startTransition(async () => {
      const res = await importDefaultShippingZones();
      setStatusMessage(
        res.addedCount > 0
          ? `تم استيراد ${res.addedCount} منطقة من الشيت بنجاح`
          : "جميع مناطق الشيت الافتراضية موجودة بالفعل"
      );
      router.refresh();
    });
  };

  const inputClass =
    "w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition";

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Truck className="w-6 h-6 text-indigo-500" />
            إدارة أسعار ومناطق الشحن
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            تحكم كامل في مناطق داخل أسوان والمحافظات: إضافة، تعديل الأسعار والتفاصيل، تفعيل/إخفاء، أو حذف.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleImportDefaults}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-bold transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-amber-500" />
            استيراد الناقص من الشيت
          </button>
          <button
            type="button"
            onClick={() => openCreate(filterType === "ASWAN_INTERNAL" ? "ASWAN_INTERNAL" : "GOVERNORATE")}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إضافة منطقة / محافظة
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="flex items-center justify-between rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="p-1 hover:bg-emerald-500/10 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setFilterType("ALL")}
          className={`text-right rounded-2xl border p-4 transition cursor-pointer ${
            filterType === "ALL"
              ? "border-indigo-500 bg-indigo-500/10"
              : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300"
          }`}
        >
          <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">كل المناطق</p>
          <p className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
            {initialZones.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFilterType("ASWAN_INTERNAL")}
          className={`text-right rounded-2xl border p-4 transition cursor-pointer ${
            filterType === "ASWAN_INTERNAL"
              ? "border-amber-500 bg-amber-500/10"
              : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
            <MapPin className="w-3.5 h-3.5" />
            <span>داخل أسوان</span>
          </div>
          <p className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{aswanCount}</p>
        </button>

        <button
          type="button"
          onClick={() => setFilterType("GOVERNORATE")}
          className={`text-right rounded-2xl border p-4 transition cursor-pointer ${
            filterType === "GOVERNORATE"
              ? "border-emerald-500 bg-emerald-500/10"
              : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Globe2 className="w-3.5 h-3.5" />
            <span>خارج أسوان (محافظات)</span>
          </div>
          <p className="text-2xl font-black text-zinc-900 dark:text-white mt-1">{govCount}</p>
        </button>
      </div>

      {/* Search */}
      <div className="relative bg-white dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <Search className="absolute right-7 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث باسم المنطقة أو المحافظة أو المدن المشمولة..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
        />
      </div>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 md:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <h2 className="text-lg font-black text-zinc-900 dark:text-white">
                {editingId ? "تعديل منطقة / محافظة شحن" : "إضافة منطقة / محافظة جديدة"}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    نطاق الشحن *
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as ShippingZoneType })
                    }
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="ASWAN_INTERNAL">داخل أسوان</option>
                    <option value="GOVERNORATE">خارج أسوان (محافظات)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    سعر الشحن (ج.م) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="مثال: 86"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    الاسم بالعربي *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                    placeholder="مثال: القاهرة والجيزة أو العقاد"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    الاسم بالإنجليزي (اختياري)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    placeholder="Auto-fills Arabic if empty"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  التفاصيل / المدن المشمولة بالعربي (اختياري)
                </label>
                <textarea
                  rows={2}
                  value={form.detailsAr}
                  onChange={(e) => setForm({ ...form, detailsAr: e.target.value })}
                  placeholder="مثال: التجمع، مدينتي، الرحاب، الشروق..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  التفاصيل بالإنجليزي (اختياري)
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={form.detailsEn}
                  onChange={(e) => setForm({ ...form, detailsEn: e.target.value })}
                  placeholder="Optional English coverage note"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    ترتيب العرض
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <label className="flex items-center gap-3 cursor-pointer p-3 mt-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <span className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
                    مفعل (يظهر للعملاء)
                  </span>
                </label>
              </div>

              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-xs font-bold text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold shadow-md cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {editingId ? "حفظ التعديلات" : "إضافة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {filteredZones.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/30 p-16 text-center">
          <Truck className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
          <p className="text-zinc-500 dark:text-zinc-400 font-bold">
            لا توجد مناطق مطابقة للبحث
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/80">
                  <th className="text-right text-xs font-bold text-zinc-500 px-5 py-4">الترتيب</th>
                  <th className="text-right text-xs font-bold text-zinc-500 px-5 py-4">المنطقة / المحافظة</th>
                  <th className="text-right text-xs font-bold text-zinc-500 px-5 py-4">النطاق</th>
                  <th className="text-right text-xs font-bold text-zinc-500 px-5 py-4">السعر</th>
                  <th className="text-right text-xs font-bold text-zinc-500 px-5 py-4">الحالة</th>
                  <th className="text-right text-xs font-bold text-zinc-500 px-5 py-4">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {filteredZones.map((zone) => (
                  <tr key={zone.id} className="hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-5 py-4 text-xs font-bold text-zinc-400">
                      #{zone.sortOrder}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-zinc-900 dark:text-zinc-100">{zone.nameAr}</p>
                      {zone.detailsAr && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2 max-w-md">
                          {zone.detailsAr}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          zone.type === "ASWAN_INTERNAL"
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                        }`}
                      >
                        {zone.type === "ASWAN_INTERNAL" ? (
                          <>
                            <MapPin className="w-3 h-3" />
                            داخل أسوان
                          </>
                        ) : (
                          <>
                            <Globe2 className="w-3 h-3" />
                            محافظات
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-black text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                      {zone.price} ج.م
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggle(zone)}
                        disabled={isPending}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                          zone.isActive
                            ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                        }`}
                      >
                        {zone.isActive ? (
                          <>
                            <ToggleRight className="w-4 h-4" /> مفعل
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4" /> مخفي
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(zone)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-bold transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(zone)}
                          disabled={isPending}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-xs font-bold transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
