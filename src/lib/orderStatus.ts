import { OrderStatus } from "@prisma/client";

export interface OrderStatusMeta {
  value: OrderStatus;
  labelAr: string;
  labelEn: string;
  badgeClass: string;
  dotClass: string;
}

export const ORDER_STATUS_LIST: OrderStatusMeta[] = [
  {
    value: "ORDERED",
    labelAr: "تم الطلب",
    labelEn: "Ordered",
    badgeClass:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    dotClass: "bg-amber-500",
  },
  {
    value: "SHIPPING",
    labelAr: "جاري الشحن",
    labelEn: "Shipping",
    badgeClass:
      "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    dotClass: "bg-blue-500",
  },
  {
    value: "DELIVERED",
    labelAr: "تم التسليم",
    labelEn: "Delivered",
    badgeClass:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    dotClass: "bg-emerald-500",
  },
  {
    value: "CANCELLED",
    labelAr: "اتلغي",
    labelEn: "Cancelled",
    badgeClass:
      "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    dotClass: "bg-red-500",
  },
];

export const ORDER_STATUS_MAP: Record<OrderStatus, OrderStatusMeta> =
  ORDER_STATUS_LIST.reduce(
    (acc, item) => {
      acc[item.value] = item;
      return acc;
    },
    {} as Record<OrderStatus, OrderStatusMeta>
  );
