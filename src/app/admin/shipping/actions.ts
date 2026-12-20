"use server";

import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth";
import { DEFAULT_SHIPPING_ZONES, ShippingZoneType } from "@/lib/shipping";
import { revalidatePath } from "next/cache";

function revalidateShippingPaths() {
  revalidatePath("/admin/shipping");
  revalidatePath("/", "layout");
}

export interface ShippingZoneInput {
  type: ShippingZoneType;
  nameAr: string;
  nameEn?: string;
  detailsAr?: string | null;
  detailsEn?: string | null;
  price: number;
  sortOrder?: number;
  isActive?: boolean;
}

export async function createShippingZone(input: ShippingZoneInput) {
  await assertAdmin();

  const nameAr = input.nameAr.trim();
  const nameEn = (input.nameEn?.trim() || nameAr).slice(0, 150);
  const price = Number(input.price);

  if (!nameAr) {
    throw new Error("اسم المنطقة أو المحافظة مطلوب");
  }
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("سعر الشحن غير صالح");
  }

  const created = await prisma.shippingZone.create({
    data: {
      type: input.type === "ASWAN_INTERNAL" ? "ASWAN_INTERNAL" : "GOVERNORATE",
      nameAr,
      nameEn,
      detailsAr: input.detailsAr?.trim() || null,
      detailsEn: input.detailsEn?.trim() || null,
      price,
      sortOrder: Number.isFinite(Number(input.sortOrder))
        ? Math.floor(Number(input.sortOrder))
        : 0,
      isActive: input.isActive ?? true,
    },
  });

  revalidateShippingPaths();
  return created;
}

export async function updateShippingZone(id: string, input: ShippingZoneInput) {
  await assertAdmin();

  const nameAr = input.nameAr.trim();
  const nameEn = (input.nameEn?.trim() || nameAr).slice(0, 150);
  const price = Number(input.price);

  if (!nameAr) {
    throw new Error("اسم المنطقة أو المحافظة مطلوب");
  }
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("سعر الشحن غير صالح");
  }

  const updated = await prisma.shippingZone.update({
    where: { id },
    data: {
      type: input.type === "ASWAN_INTERNAL" ? "ASWAN_INTERNAL" : "GOVERNORATE",
      nameAr,
      nameEn,
      detailsAr: input.detailsAr?.trim() || null,
      detailsEn: input.detailsEn?.trim() || null,
      price,
      sortOrder: Number.isFinite(Number(input.sortOrder))
        ? Math.floor(Number(input.sortOrder))
        : 0,
      isActive: input.isActive ?? true,
    },
  });

  revalidateShippingPaths();
  return updated;
}

export async function toggleShippingZoneActive(id: string, isActive: boolean) {
  await assertAdmin();
  await prisma.shippingZone.update({
    where: { id },
    data: { isActive },
  });
  revalidateShippingPaths();
}

export async function deleteShippingZone(id: string) {
  await assertAdmin();
  await prisma.shippingZone.delete({
    where: { id },
  });
  revalidateShippingPaths();
}

export async function importDefaultShippingZones() {
  await assertAdmin();

  const existing = await prisma.shippingZone.findMany({
    select: { type: true, nameAr: true },
  });
  const existingKeys = new Set(existing.map((z) => `${z.type}::${z.nameAr.trim()}`));

  const toCreate = DEFAULT_SHIPPING_ZONES.filter(
    (z) => !existingKeys.has(`${z.type}::${z.nameAr.trim()}`)
  );

  if (toCreate.length > 0) {
    await prisma.shippingZone.createMany({
      data: toCreate.map((z) => ({
        type: z.type,
        nameAr: z.nameAr,
        nameEn: z.nameEn,
        detailsAr: z.detailsAr,
        detailsEn: z.detailsEn,
        price: z.price,
        sortOrder: z.sortOrder,
        isActive: true,
      })),
    });
  }

  revalidateShippingPaths();
  return { addedCount: toCreate.length };
}
