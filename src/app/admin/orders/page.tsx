import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";
import Link from "next/link";
import {
  ClipboardList,
  Phone,
  MapPin,
  User,
  Calendar,
  Package,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
} from "lucide-react";
import { ORDER_STATUS_LIST, ORDER_STATUS_MAP } from "@/lib/orderStatus";
import OrderStatusSelect from "./components/OrderStatusSelect";
import OrderFilters from "./components/OrderFilters";
import DeleteButton from "../components/DeleteButton";
import { deleteOrder } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const query = await searchParams;
  const searchTerm = query.q?.trim() || "";
  const statusFilter = query.status || "ALL";
  const currentPage = Math.max(1, parseInt(query.page || "1", 10) || 1);
  const pageSize = 15;

  const where: {
    status?: OrderStatus;
    OR?: Array<Record<string, unknown>>;
  } = {};

  if (
    statusFilter &&
    statusFilter !== "ALL" &&
    statusFilter in ORDER_STATUS_MAP
  ) {
    where.status = statusFilter as OrderStatus;
  }

  if (searchTerm) {
    where.OR = [
      { orderNumber: { contains: searchTerm, mode: "insensitive" } },
      { customerName: { contains: searchTerm, mode: "insensitive" } },
      { customerPhone: { contains: searchTerm, mode: "insensitive" } },
    ];
  }

  const [orders, totalCount, groupedCounts] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countByStatus: Record<OrderStatus, number> = {
    ORDERED: 0,
    SHIPPING: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  let allOrdersTotal = 0;
  for (const row of groupedCounts) {
    countByStatus[row.status] = row._count._all;
    allOrdersTotal += row._count._all;
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-indigo-500" />
            إدارة الطلبات
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            إجمالي {allOrdersTotal} طلب مسجل في النظام
          </p>
        </div>
      </div>

      {/* Quick Status Pills */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Link
          href="/admin/orders"
          className={`rounded-2xl border p-4 transition ${
            statusFilter === "ALL"
              ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
              : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700"
          }`}
        >
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">كل الطلبات</p>
          <p className="text-2xl font-black mt-1 text-zinc-900 dark:text-white">{allOrdersTotal}</p>
        </Link>

        {ORDER_STATUS_LIST.map((st) => (
          <Link
            key={st.value}
            href={`/admin/orders?status=${st.value}`}
            className={`rounded-2xl border p-4 transition ${
              statusFilter === st.value
                ? "border-indigo-500 bg-indigo-500/10"
                : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${st.dotClass}`} />
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{st.labelAr}</p>
            </div>
            <p className="text-2xl font-black mt-1 text-zinc-900 dark:text-white">
              {countByStatus[st.value]}
            </p>
          </Link>
        ))}
      </div>

      {/* Search & Status Filter */}
      <OrderFilters searchTerm={searchTerm} statusFilter={statusFilter} />

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/30 p-16 text-center">
          <ClipboardList className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">
            لا توجد طلبات مطابقة حالياً
          </p>
          <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1">
            ستظهر الطلبات الجديدة هنا فور تأكيد العملاء لها
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 md:p-6 shadow-sm space-y-4"
            >
              {/* Top Row: Order Number, Date, Total, Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    dir="ltr"
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-mono font-black text-sm tracking-wide"
                  >
                    {order.orderNumber}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Intl.DateTimeFormat("ar-EG", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(order.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-left">
                    {order.shippingCost > 0 && (
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        منتجات: {order.subtotalAmount} ج + شحن ({order.shippingZoneName || "منطقة"}): {order.shippingCost} ج
                      </p>
                    )}
                    <span className="text-xs text-zinc-400 ml-1.5">الإجمالي:</span>
                    <span className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {order.totalAmount} ج
                    </span>
                  </div>
                  <OrderStatusSelect orderId={order.id} initialStatus={order.status} />
                  <form action={deleteOrder.bind(null, order.id)}>
                    <DeleteButton itemName={`الطلب ${order.orderNumber}`} />
                  </form>
                </div>
              </div>

              {/* Middle Row: Customer Info & Items */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Customer Details */}
                <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-100 dark:border-zinc-800/80 p-4 space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-bold">
                    <User className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>{order.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                    <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                    <a
                      href={`tel:${order.customerPhone}`}
                      dir="ltr"
                      className="hover:underline font-medium"
                    >
                      {order.customerPhone}
                    </a>
                  </div>
                  <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-300">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{order.customerAddress}</span>
                  </div>
                  {order.notes && (
                    <div className="flex items-start gap-2 text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-200/70 dark:border-zinc-800">
                      <MessageSquare className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span className="text-xs">{order.notes}</span>
                    </div>
                  )}
                </div>

                {/* Items */}
                <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-100 dark:border-zinc-800/80 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2">
                    <Package className="w-3.5 h-3.5" />
                    <span>المنتجات المطلوبة ({order.items.length})</span>
                  </div>
                  <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-bold text-zinc-900 dark:text-zinc-100">
                            {item.productNameAr}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {item.sizeAr} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-bold text-zinc-800 dark:text-zinc-200 shrink-0">
                          {item.totalPrice} ج
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              {currentPage > 1 && (
                <Link
                  href={`/admin/orders?page=${currentPage - 1}${
                    searchTerm ? `&q=${encodeURIComponent(searchTerm)}` : ""
                  }${statusFilter !== "ALL" ? `&status=${statusFilter}` : ""}`}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  <ChevronRight className="w-4 h-4" />
                  السابق
                </Link>
              )}
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                صفحة {currentPage} من {totalPages}
              </span>
              {currentPage < totalPages && (
                <Link
                  href={`/admin/orders?page=${currentPage + 1}${
                    searchTerm ? `&q=${encodeURIComponent(searchTerm)}` : ""
                  }${statusFilter !== "ALL" ? `&status=${statusFilter}` : ""}`}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  التالي
                  <ChevronLeft className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
