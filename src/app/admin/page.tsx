import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";
import {
  Grid2X2,
  Package,
  TrendingUp,
  AlertCircle,
  ClipboardList,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  Banknote,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { ORDER_STATUS_MAP } from "@/lib/orderStatus";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [
    categoriesCount,
    productsCount,
    variantsCount,
    ordersByStatus,
    recentOrders,
  ] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.productVariant.count(),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const statusCounts: Record<OrderStatus, number> = {
    ORDERED: 0,
    SHIPPING: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  let totalOrders = 0;
  let deliveredRevenue = 0;
  let activeRevenue = 0;

  for (const row of ordersByStatus) {
    statusCounts[row.status] = row._count._all;
    totalOrders += row._count._all;
    const sum = row._sum.totalAmount || 0;
    if (row.status === "DELIVERED") {
      deliveredRevenue += sum;
    }
    if (row.status !== "CANCELLED") {
      activeRevenue += sum;
    }
  }

  const orderStats = [
    {
      label: "إجمالي الطلبات",
      value: totalOrders,
      icon: ClipboardList,
      color: "from-violet-500 to-purple-600",
      shadow: "shadow-purple-500/25",
      href: "/admin/orders",
    },
    {
      label: "تم الطلب",
      value: statusCounts.ORDERED,
      icon: Clock,
      color: "from-amber-400 to-orange-500",
      shadow: "shadow-amber-500/25",
      href: "/admin/orders?status=ORDERED",
    },
    {
      label: "جاري الشحن",
      value: statusCounts.SHIPPING,
      icon: Truck,
      color: "from-sky-400 to-blue-600",
      shadow: "shadow-blue-500/25",
      href: "/admin/orders?status=SHIPPING",
    },
    {
      label: "تم التسليم",
      value: statusCounts.DELIVERED,
      icon: CheckCircle2,
      color: "from-emerald-400 to-green-600",
      shadow: "shadow-emerald-500/25",
      href: "/admin/orders?status=DELIVERED",
    },
    {
      label: "اتلغي",
      value: statusCounts.CANCELLED,
      icon: XCircle,
      color: "from-rose-500 to-red-600",
      shadow: "shadow-red-500/25",
      href: "/admin/orders?status=CANCELLED",
    },
  ];

  const stats = [
    { label: "إجمالي الأقسام", value: categoriesCount, icon: Grid2X2, color: "from-blue-500 to-indigo-600", shadow: "shadow-indigo-500/30" },
    { label: "إجمالي المنتجات", value: productsCount, icon: Package, color: "from-emerald-400 to-teal-600", shadow: "shadow-teal-500/30" },
    { label: "إجمالي مقاسات/أحجام", value: variantsCount, icon: TrendingUp, color: "from-orange-400 to-rose-600", shadow: "shadow-rose-500/30" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex flex-col gap-2 relative">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full" />
        <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 relative z-10">ملخص النظام</h1>
        <p className="text-zinc-500 dark:text-zinc-400 relative z-10">نظرة عامة سريعة على إحصائيات متجر أبو الخطاب للعطور والطلبات.</p>
      </div>

      {/* إحصائيات الطلبات */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-500" />
            إحصائيات الطلبات
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            عرض كل الطلبات
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {orderStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="relative group overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 hover:border-indigo-400/50 dark:hover:border-indigo-500/40 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className={`absolute top-0 right-0 w-full h-1.5 bg-gradient-to-r ${stat.color} opacity-85`} />
                <div className="p-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                      {stat.value}
                    </h3>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-1.5">
                      {stat.label}
                    </p>
                  </div>
                  <div className={`p-3 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-md ${stat.shadow} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* ملخص المبيعات */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                إجمالي مبيعات الطلبات المسلمة
              </p>
              <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {deliveredRevenue.toLocaleString("ar-EG")} <span className="text-base font-bold">جنيه</span>
              </h3>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Banknote className="w-7 h-7" />
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 p-6 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                إجمالي قيمة الطلبات الفعالة (بدون الملغاة)
              </p>
              <h3 className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                {activeRevenue.toLocaleString("ar-EG")} <span className="text-base font-bold">جنيه</span>
              </h3>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>

      {/* إحصائيات المتجر */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="relative group overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className={`absolute top-0 right-0 w-full h-1.5 bg-gradient-to-r ${stat.color} opacity-80`} />
              <div className="p-7">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-4xl font-black text-zinc-900 dark:text-white tracking-tight">{stat.value}</h3>
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-2">{stat.label}</p>
                  </div>
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg ${stat.shadow} transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-gradient-to-br opacity-[0.03] dark:opacity-[0.05] rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* أحدث الطلبات */}
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold dark:text-zinc-100 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-indigo-500" />
              أحدث الطلبات
            </h3>
            <Link href="/admin/orders" className="text-xs font-bold text-indigo-500 hover:underline">
              إدارة الطلبات
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-zinc-500 py-6 text-center">لا توجد طلبات مسجلة حتى الآن</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => {
                const statusMeta = ORDER_STATUS_MAP[order.status];
                return (
                  <Link
                    key={order.id}
                    href={`/admin/orders?q=${encodeURIComponent(order.orderNumber)}`}
                    className="p-3.5 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span dir="ltr" className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400">
                          {order.orderNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}>
                          {statusMeta.labelAr}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate mt-1">
                        {order.customerName} — {order.items.length} منتج
                      </p>
                    </div>
                    <span className="font-black text-sm text-amber-600 dark:text-amber-400 shrink-0">
                      {order.totalAmount} ج
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* إجراءات سريعة */}
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 shadow-sm">
          <h3 className="text-xl font-bold dark:text-zinc-100 flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-indigo-500" />
            إجراءات سريعة
          </h3>
          <div className="flex flex-col gap-3">
            <Link href="/admin/orders" className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition flex items-center justify-between group">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300 group-hover:text-violet-600 dark:group-hover:text-violet-400">متابعة وإدارة الطلبات</span>
              <span className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-sm leading-none group-hover:scale-110 transition">
                {totalOrders}
              </span>
            </Link>
            <Link href="/admin/products/new" className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition flex items-center justify-between group">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">إضافة منتج جديد</span>
              <span className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg leading-none group-hover:scale-110 transition">+</span>
            </Link>
            <Link href="/admin/categories/new" className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition flex items-center justify-between group">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300 group-hover:text-teal-600 dark:group-hover:text-teal-400">إضافة قسم جديد</span>
              <span className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg leading-none group-hover:scale-110 transition">+</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
