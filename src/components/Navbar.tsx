"use client";

import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Globe, ShoppingBag, Menu, X } from 'lucide-react';
import { usePathname, useRouter, Link } from '../i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useCart } from '@/store/useCart';
import CartSheet from '../modules/cart/components/CartSheet';
import ThemeToggle from './ThemeToggle';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cartItemsCount = useCart(state => state.getTotalCount());
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleLanguage = () => {
    const nextLocale = locale === 'ar' ? 'en' : 'ar';
    router.replace(pathname, { locale: nextLocale });
  };

  const t = useTranslations("home");
  const navT = useTranslations("navbar");

  const navLinks = [
    { name: navT('home'), href: '/' },
    { name: navT('products'), href: '/products' },
    { name: navT('offers'), href: '/#offers' },
    { name: navT('categories'), href: '/#categories' },
    { name: navT('contact'), href: '/#footer' },
  ];

  return (
    <>
      <nav 
        className="fixed top-0 left-0 right-0 z-50 bg-[#faf8f5]/85 dark:bg-black/60 backdrop-blur-md border-b border-stone-200/80 dark:border-white/10 transition-colors duration-300"
      >
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Brand / Logo */}
            <Link href="/" className="flex items-center gap-3 cursor-pointer group">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-amber-500/60 dark:border-yellow-500/50 shadow-xs group-hover:scale-105 transition-transform duration-300">
                <Image 
                  src="/images/logo.jpg" 
                  alt="Logo" 
                  fill 
                  sizes="48px"
                  className="object-cover"
                  priority
                />
              </div>
              <span className="text-xl font-bold text-transparent bg-clip-text bg-linear-to-r from-amber-700 via-amber-600 to-yellow-600 dark:from-yellow-200 dark:to-yellow-500 hidden lg:block font-cairo tracking-tight">
                {t('brand')}
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={cn(
                    "text-sm font-semibold transition-colors duration-200",
                    pathname === link.href 
                      ? "text-amber-600 dark:text-yellow-500" 
                      : "text-stone-700 hover:text-amber-600 dark:text-white/70 dark:hover:text-yellow-400"
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Theme Toggle (Desktop & Mobile) */}
              <ThemeToggle />

              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="سلة التسوق"
                className="relative p-2.5 rounded-full bg-stone-100 hover:bg-stone-200/80 border border-stone-200/80 text-stone-800 dark:bg-white/5 dark:hover:bg-white/10 dark:border-white/10 dark:text-white transition-all duration-300 ring-offset-background focus:ring-2 focus:ring-amber-500/50 ring-inset cursor-pointer"
              >
                <ShoppingBag size={20} className="text-amber-600 dark:text-yellow-500" />
                {mounted && cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in duration-300 shadow-xs">
                    {cartItemsCount}
                  </span>
                )}
              </button>

              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full bg-stone-100 hover:bg-stone-200/80 border border-stone-200/80 text-stone-800 dark:bg-white/5 dark:hover:bg-white/10 dark:border-white/10 dark:text-white transition-all duration-300 cursor-pointer text-sm font-semibold"
              >
                <Globe size={18} className="text-amber-600 dark:text-yellow-500" />
                <span>
                  {locale === 'ar' ? 'English' : 'عربي'}
                </span>
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="القائمة"
                className="p-2.5 rounded-full bg-stone-100 hover:bg-stone-200/80 border border-stone-200/80 text-stone-800 dark:bg-white/5 dark:hover:bg-white/10 dark:border-white/10 dark:text-white transition-all duration-300 md:hidden cursor-pointer"
              >
                {isMenuOpen ? (
                  <X size={22} className="text-amber-600 dark:text-yellow-500" />
                ) : (
                  <Menu size={22} className="text-amber-600 dark:text-yellow-500" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#faf8f5]/98 dark:bg-zinc-900/98 backdrop-blur-xl border-b border-stone-200 dark:border-white/10 overflow-hidden shadow-xl"
            >
              <div className="flex flex-col p-4 space-y-3">
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "text-base font-bold p-3 rounded-xl transition-colors",
                      pathname === link.href 
                        ? "bg-amber-500/15 text-amber-700 dark:bg-yellow-500/15 dark:text-yellow-400" 
                        : "text-stone-700 hover:bg-stone-100 hover:text-stone-900 dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white"
                    )}
                  >
                    {link.name}
                  </Link>
                ))}
                
                {/* Mobile Language Toggle */}
                <button
                  onClick={() => { toggleLanguage(); setIsMenuOpen(false); }}
                  className="flex items-center gap-3 p-3 rounded-xl text-stone-700 hover:bg-stone-100 hover:text-stone-900 dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <Globe size={20} className="text-amber-600 dark:text-yellow-500" />
                  <span className="font-bold text-sm">
                    {locale === 'ar' ? 'English Language' : 'اللغة العربية'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <CartSheet isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
