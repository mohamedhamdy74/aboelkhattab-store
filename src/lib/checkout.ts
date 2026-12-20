export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201156732953";

export interface CheckoutOrderItem {
  productId: string;
  variantId: string;
  nameAr: string;
  nameEn: string;
  sizeAr: string;
  sizeEn: string;
  price: number;
  quantity: number;
}

export interface CheckoutCustomerData {
  name: string;
  phone: string;
  shippingZoneId: string;
  streetAddress: string;
  notes?: string;
}

export interface PlaceOrderResult {
  id: string;
  orderNumber: string;
  status: string;
  subtotalAmount: number;
  shippingCost: number;
  shippingZoneName: string | null;
  totalAmount: number;
  whatsappUrl: string;
}

export function buildWhatsAppOrderUrl(params: {
  orderNumber: string;
  items: CheckoutOrderItem[];
  customer: CheckoutCustomerData;
  fullAddress: string;
  subtotalAmount: number;
  shippingCost: number;
  shippingZoneName: string | null;
  totalAmount: number;
  isAr: boolean;
}): string {
  const {
    orderNumber,
    items,
    customer,
    fullAddress,
    subtotalAmount,
    shippingCost,
    shippingZoneName,
    totalAmount,
    isAr,
  } = params;

  let message = isAr
    ? `🛒 *طلب جديد من متجر أبو الخطاب*\n` +
      `🔖 *رقم الطلب:* ${orderNumber}\n\n`
    : `🛒 *New Order from Abu Alkhattab Store*\n` +
      `🔖 *Order Number:* ${orderNumber}\n\n`;

  items.forEach((item, index) => {
    const prefix = items.length > 1 ? `${index + 1}. ` : "";
    message += isAr
      ? `${prefix}📦 *المنتج:* ${item.nameAr}\n` +
        `📏 *الحجم:* ${item.sizeAr}\n` +
        `🔢 *الكمية:* ${item.quantity}\n` +
        `💰 *السعر:* ${item.price * item.quantity} جنيه\n`
      : `${prefix}📦 *Product:* ${item.nameEn}\n` +
        `📏 *Size:* ${item.sizeEn}\n` +
        `🔢 *Quantity:* ${item.quantity}\n` +
        `💰 *Price:* ${item.price * item.quantity} EGP\n`;
    if (items.length > 1) {
      message += `--------------------------\n`;
    }
  });

  message += isAr
    ? `\n💵 *إجمالي المنتجات:* ${subtotalAmount} جنيه\n` +
      `🚚 *الشحن (${shippingZoneName || "حسب المنطقة"}):* ${shippingCost} جنيه\n` +
      `✅ *الإجمالي النهائي:* ${totalAmount} جنيه\n\n` +
      `👤 *الاسم:* ${customer.name}\n` +
      `📱 *الهاتف:* ${customer.phone}\n` +
      `📍 *العنوان:* ${fullAddress}\n` +
      (customer.notes?.trim() ? `📝 *ملاحظات:* ${customer.notes.trim()}\n` : "")
    : `\n💵 *Subtotal:* ${subtotalAmount} EGP\n` +
      `🚚 *Shipping (${shippingZoneName || "Area"}):* ${shippingCost} EGP\n` +
      `✅ *Final Total:* ${totalAmount} EGP\n\n` +
      `👤 *Name:* ${customer.name}\n` +
      `📱 *Phone:* ${customer.phone}\n` +
      `📍 *Address:* ${fullAddress}\n` +
      (customer.notes?.trim() ? `📝 *Notes:* ${customer.notes.trim()}\n` : "");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export async function submitOrderAndOpenWhatsApp(params: {
  items: CheckoutOrderItem[];
  customer: CheckoutCustomerData;
  isAr: boolean;
}): Promise<PlaceOrderResult> {
  const { items, customer, isAr } = params;

  // Open tab synchronously before async fetch so popup blockers don't block WhatsApp
  const waWindow = typeof window !== "undefined" ? window.open("", "_blank") : null;
  if (waWindow) {
    try {
      waWindow.document.write(
        `<html dir="${isAr ? "rtl" : "ltr"}"><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;background:#09090b;color:#fff;margin:0;"><p>${
          isAr ? "جاري تأكيد الطلب وتحويلك إلى واتساب..." : "Confirming order and opening WhatsApp..."
        }</p></body></html>`
      );
    } catch {
      // Ignore cross-origin or document access restrictions
    }
  }

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: customer.name.trim(),
        customerPhone: customer.phone.trim(),
        shippingZoneId: customer.shippingZoneId,
        streetAddress: customer.streetAddress.trim(),
        notes: customer.notes?.trim() || "",
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || (isAr ? "تعذر إتمام الطلب" : "Failed to submit order"));
    }

    const whatsappUrl = buildWhatsAppOrderUrl({
      orderNumber: data.orderNumber,
      items,
      customer,
      fullAddress: data.customerAddress || customer.streetAddress.trim(),
      subtotalAmount: data.subtotalAmount,
      shippingCost: data.shippingCost,
      shippingZoneName: data.shippingZoneName,
      totalAmount: data.totalAmount,
      isAr,
    });

    if (waWindow) {
      waWindow.location.href = whatsappUrl;
    } else if (typeof window !== "undefined") {
      window.location.href = whatsappUrl;
    }

    return {
      id: data.id,
      orderNumber: data.orderNumber,
      status: data.status,
      subtotalAmount: data.subtotalAmount,
      shippingCost: data.shippingCost,
      shippingZoneName: data.shippingZoneName,
      totalAmount: data.totalAmount,
      whatsappUrl,
    };
  } catch (err) {
    if (waWindow && !waWindow.closed) {
      waWindow.close();
    }
    throw err;
  }
}
