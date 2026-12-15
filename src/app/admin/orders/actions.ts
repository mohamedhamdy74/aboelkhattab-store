"use server";

import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  await assertAdmin();

  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function deleteOrder(orderId: string) {
  await assertAdmin();

  await prisma.order.delete({
    where: { id: orderId },
  });

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}
