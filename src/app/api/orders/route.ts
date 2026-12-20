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
  shippingZoneId?: string;
  streetAddress?: string;
  notes?: string;
  items?: OrderRequestItem[];
}

const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const RATE_LIMIT_MAX_REQUESTS = 10;
const ipOrderTimestamps = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Periodic cleanup to keep memory bounded
  if (ipOrderTimestamps.size > 500) {
    for (const [key, stamps] of ipOrderTimestamps.entries()) {
      const recent = stamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) ipOrderTimestamps.delete(key);
      else ipOrderTimestamps.set(key, recent);
    }
  }

  const recent = (ipOrderTimestamps.get(ip) || []).filter(
    (ts) => ts > windowStart
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipOrderTimestamps.set(ip, recent);
    return true;
  }

  recent.push(now);
  ipOrderTimestamps.set(ip, recent);
  return false;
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
    const forwardedFor = req.headers.get("x-forwarded-for") || "";
    const clientIp = forwardedFor.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: "تم إرسال عدة طلبات في وقت قصير، يرجى المحاولة بعد دقائق" },
        { status: 429 }
      );
    }

    const body = (await req.json()) as OrderRequestBody;

    const customerName = body.customerName?.trim().slice(0, 120) || "";
    const customerPhone = body.customerPhone?.trim().slice(0, 30) || "";
    const shippingZoneId = body.shippingZoneId?.trim() || "";
    const streetAddress = body.streetAddress?.trim().slice(0, 300) || "";
    const legacyAddress = body.customerAddress?.trim().slice(0, 400) || "";
    const notes = body.notes?.trim().slice(0, 500) || null;
    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 50) : [];

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { error: "بيانات العميل (الاسم، الهاتف) مطلوبة" },
        { status: 400 }
      );
    }

    if (!shippingZoneId && !legacyAddress) {
      return NextResponse.json(
        { error: "يرجى اختيار منطقة/محافظة التوصيل وكتابة العنوان" },
        { status: 400 }
      );
    }

    if (shippingZoneId && !streetAddress) {
      return NextResponse.json(
        { error: "يرجى كتابة تفاصيل العنوان داخل المنطقة المختارة" },
        { status: 400 }
      );
    }

    // Resolve authoritative shipping zone & rate from DB
    let shippingZone = null;
    if (shippingZoneId) {
      shippingZone = await prisma.shippingZone.findFirst({
        where: { id: shippingZoneId, isActive: true },
      });
      if (!shippingZone) {
        return NextResponse.json(
          { error: "منطقة الشحن المختارة غير متاحة حالياً، يرجى إعادة الاختيار" },
          { status: 400 }
        );
      }
    }

    const scopeLabel = shippingZone
      ? shippingZone.type === "ASWAN_INTERNAL"
        ? "داخل أسوان"
        : "محافظات"
      : "";
    const customerAddress = shippingZone
      ? `${scopeLabel} - ${shippingZone.nameAr} - ${streetAddress}`.slice(0, 400)
      : legacyAddress;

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

    let subtotalAmount = 0;

    for (const reqItem of rawItems) {
      const variant = variantMap.get(reqItem.variantId);
      if (!variant || !variant.product || !variant.product.isActive) {
        return NextResponse.json(
          { error: "أحد المنتجات المطلوبة غير متاح حالياً" },
          { status: 400 }
        );
      }

      const quantity = Math.min(99, Math.max(1, Math.floor(Number(reqItem.quantity) || 1)));
      const unitPrice = variant.price;
      const totalPrice = unitPrice * quantity;
      subtotalAmount += totalPrice;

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

    const shippingCost = shippingZone ? shippingZone.price : 0;
    const shippingZoneName = shippingZone ? shippingZone.nameAr : null;
    const totalAmount = subtotalAmount + shippingCost;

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
            subtotalAmount,
            shippingCost,
            shippingZoneId: shippingZone?.id || null,
            shippingZoneName,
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
        customerAddress: createdOrder.customerAddress,
        subtotalAmount: createdOrder.subtotalAmount,
        shippingCost: createdOrder.shippingCost,
        shippingZoneName: createdOrder.shippingZoneName,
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
