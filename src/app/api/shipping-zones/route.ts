import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const zones = await prisma.shippingZone.findMany({
      where: { isActive: true },
      orderBy: [
        { type: "asc" },
        { sortOrder: "asc" },
        { price: "asc" },
        { nameAr: "asc" },
      ],
    });

    return NextResponse.json({ zones });
  } catch (error) {
    console.error("[GET_SHIPPING_ZONES]", error);
    return NextResponse.json(
      { error: "تعذر تحميل مناطق الشحن" },
      { status: 500 }
    );
  }
}
