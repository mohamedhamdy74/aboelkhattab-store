"use client";

import { Search, Filter } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { ORDER_STATUS_LIST } from "@/lib/orderStatus";

export default function OrderFilters({
  searchTerm,
  statusFilter,
}: {
  searchTerm: string;
  statusFilter: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const updateParams = (updates: { q?: string; status?: string }) => {
    const params = new URLSearchParams(searchParams);
    if (updates.q !== undefined) {
      if (updates.q) params.set("q", updates.q);
      else params.delete("q");
    }
    if (updates.status !== undefined) {
      if (updates.status && updates.status !== "ALL") {
        params.set("status", updates.status);
      } else {
        params.delete("status");
      }
    }
    params.set("page", "1");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-opacity ${
        isPending ? "opacity-60" : "opacity-100"
      }`}
    >
      <div className="md:col-span-2 relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          defaultValue={searchTerm}
          onChange={(e) => updateParams({ q: e.target.value })}
          placeholder="ابحث برقم الطلب أو اسم العميل أو رقم الهاتف..."
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
        />
      </div>

      <div className="relative">
        <select
          value={statusFilter || "ALL"}
          onChange={(e) => updateParams({ status: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition appearance-none cursor-pointer"
        >
          <option value="ALL">كل الحالات</option>
          {ORDER_STATUS_LIST.map((st) => (
            <option key={st.value} value={st.value}>
              {st.labelAr}
            </option>
          ))}
        </select>
        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
      </div>
    </div>
  );
}
