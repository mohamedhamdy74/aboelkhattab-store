"use client";

import { OrderStatus } from "@prisma/client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { ORDER_STATUS_LIST, ORDER_STATUS_MAP } from "@/lib/orderStatus";
import { updateOrderStatus } from "../actions";

export default function OrderStatusSelect({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: OrderStatus;
}) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [isPending, startTransition] = useTransition();

  const meta = ORDER_STATUS_MAP[status];

  const handleChange = (nextStatus: OrderStatus) => {
    setStatus(nextStatus);
    startTransition(async () => {
      try {
        await updateOrderStatus(orderId, nextStatus);
      } catch {
        setStatus(initialStatus);
      }
    });
  };

  return (
    <div className="inline-flex items-center gap-2">
      <select
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value as OrderStatus)}
        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/40 bg-white dark:bg-zinc-950 ${meta.badgeClass} ${
          isPending ? "opacity-60 cursor-wait" : ""
        }`}
      >
        {ORDER_STATUS_LIST.map((item) => (
          <option
            key={item.value}
            value={item.value}
            className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
          >
            {item.labelAr}
          </option>
        ))}
      </select>
      {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />}
    </div>
  );
}
