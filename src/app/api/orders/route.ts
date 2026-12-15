import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

interface OrderRequestItem {
  productId: string;
  variantId: string;
  quantity: number;
}

interface OrderRequestBody {
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  notes?: string;
  items?: OrderRequestItem[];
}

function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${yy}${mm}${dd}-${randomCode}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as OrderRequestBody;

    const customerName = body.customerName?.trim() || "";
    const customerPhone = body.customerPhone?.trim() || "";
    const customerAddress = body.customerAddress?.trim() || "";
    const notes = body.notes?.trim() || null;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !customerAddress) {
      return NextResponse.json(
        { error: "بيانات العميل (الاسم، الهاتف، العنوان) مطلوبة" },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "لا توجد منتجات في الطلب" },
        { status: 400 }
      );
    }

    // Validate and resolve variants from the database to ensure authoritative prices
    const variantIds = Array.from(new Set(rawItems.map((i) => i.variantId).filter(Boolean)));
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    });
    const variantMap = new Map(variants.map((v) => [v.id, v]));

    const orderItemsData: Array<{
      productId: string;
      variantId: string;
      productNameAr: string;
      productNameEn: string;
      sizeAr: string;
      sizeEn: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }> = [];

    let totalAmount = 0;

    for (const reqItem of rawItems) {
      const variant = variantMap.get(reqItem.variantId);
      if (!variant || !variant.product) {
        return NextResponse.json(
          { error: "أحد المنتجات المطلوبة غير متاح حالياً" },
          { status: 400 }
        );
      }

      const quantity = Math.max(1, Math.floor(Number(reqItem.quantity) || 1));
      const unitPrice = variant.price;
      const totalPrice = unitPrice * quantity;
      totalAmount += totalPrice;

      orderItemsData.push({
        productId: variant.productId,
        variantId: variant.id,
        productNameAr: variant.product.nameAr,
        productNameEn: variant.product.nameEn,
        sizeAr: variant.sizeAr,
        sizeEn: variant.sizeEn,
        quantity,
        unitPrice,
        totalPrice,
      });
    }

    // Create order with retry on unique orderNumber collision
    let createdOrder = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const orderNumber = generateOrderNumber();
      try {
        createdOrder = await prisma.order.create({
          data: {
            orderNumber,
            customerName,
            customerPhone,
            customerAddress,
            notes,
            totalAmount,
            status: "ORDERED",
            items: {
              create: orderItemsData,
            },
          },
          include: { items: true },
        });
        break;
      } catch (err: unknown) {
        const isUniqueViolation =
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code?: string }).code === "P2002";
        if (!isUniqueViolation || attempt === 4) {
          throw err;
        }
      }
    }

    if (!createdOrder) {
      return NextResponse.json(
        { error: "تعذر إنشاء رقم الطلب، حاول مرة أخرى" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        id: createdOrder.id,
        orderNumber: createdOrder.orderNumber,
        status: createdOrder.status,
        totalAmount: createdOrder.totalAmount,
        createdAt: createdOrder.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء تسجيل الطلب" },
      { status: 500 }
    );
  }
}
