import Hero from "./components/Hero";
import { HERO_SLIDES } from "@/lib/heroSlides";
import About from "./components/About";
import OffersSection from "./components/OffersSection";
import FeaturedProducts from "./components/FeaturedProducts";
import Categories from "./components/Categories";
import Reviews from "./components/Reviews";

import { prisma } from "@/lib/prisma";

function shuffleSlides(list: readonly string[]): string[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default async function HomeModule() {
  const initialSlides = shuffleSlides(HERO_SLIDES);

  const [categories, featuredProducts, offerProducts] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: {
        category: true,
        variants: {
          orderBy: [{ isDefault: 'desc' }, { price: 'asc' }],
          take: 1
        }
      },
      orderBy: { createdAt: 'asc' },
      take: 12, // Increased count for the new slider
    }),
    prisma.product.findMany({
      where: { isActive: true, isOffer: true },
      include: {
        category: true,
        variants: {
          orderBy: [{ isDefault: 'desc' }, { price: 'asc' }],
          take: 1
        }
      },
      orderBy: { updatedAt: 'desc' },
      take: 12,
    }),
  ]);

  return (
    <main className="min-h-dvh bg-[#faf8f5] dark:bg-black w-full overflow-hidden transition-colors duration-300">
      <Hero initialSlides={initialSlides} />
      <About />
      <OffersSection products={offerProducts} />
      <FeaturedProducts products={featuredProducts} />
      <Categories categories={categories} />
      <Reviews />
    </main>
  );
}

