import { prisma } from "@/lib/prisma";
import ShippingManager from "./components/ShippingManager";

export const dynamic = "force-dynamic";

export default async function AdminShippingPage() {
  const zones = await prisma.shippingZone.findMany({
    orderBy: [
      { type: "asc" },
      { sortOrder: "asc" },
      { price: "asc" },
      { nameAr: "asc" },
    ],
  });

  return <ShippingManager initialZones={zones} />;
}
