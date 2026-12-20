import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductDetailClient from "@/modules/products/components/ProductDetailClient";

export default async function ProductDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  
  const [product, shippingZones] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id, isActive: true },
      include: {
        category: true,
        variants: {
          orderBy: [{ isDefault: 'desc' }, { price: 'asc' }]
        }
      }
    }),
    prisma.shippingZone.findMany({
      where: { isActive: true },
      orderBy: [
        { type: 'asc' },
        { sortOrder: 'asc' },
        { price: 'asc' },
        { nameAr: 'asc' },
      ],
    }),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} shippingZones={shippingZones} />;
}
