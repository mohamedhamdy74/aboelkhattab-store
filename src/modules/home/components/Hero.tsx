"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "../../../i18n/routing";
import { useState, useEffect } from "react";

export default function Hero() {
  const t = useTranslations("home");
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    "/images/slide1.jpg",
    "/images/slide2.jpg",
    "/images/slide3.jpg",
    "/images/slide4.jpg",
    "/images/slide5.jpg",
    "/images/slide8.jpg",
    "/images/slide9.jpg",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#faf8f5] dark:bg-black text-stone-900 dark:text-white transition-colors duration-300">
      {/* Background Slider */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Image
              src={slides[currentSlide]}
              alt="Background"
              fill
              sizes="100vw"
              className="object-cover opacity-35 dark:opacity-60 transition-opacity duration-700"
              priority={currentSlide === 0}
            />
            {/* Overlay Gradient for high readability in both modes */}
            <div className="absolute inset-0 bg-linear-to-b from-[#faf8f5]/85 via-[#faf8f5]/70 to-[#faf8f5] dark:from-black/85 dark:via-black/50 dark:to-black/95 transition-colors duration-300" />
            <div className="absolute inset-0 bg-radial-gradient(circle_at_center,transparent_0%,#faf8f5_100%) dark:bg-radial-gradient(circle_at_center,transparent_0%,black_100%) opacity-60" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Decorative Warm Blurs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-1">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-amber-500/15 dark:bg-yellow-500/10 blur-[130px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-400/10 dark:bg-indigo-600/10 blur-[150px]" />
      </div>

      <div className="container relative z-10 mx-auto px-4 flex flex-col items-center text-center mt-20">
        {/* Logo Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="relative w-40 h-40 md:w-52 md:h-52 rounded-full overflow-hidden border-4 border-amber-500/60 dark:border-yellow-500/40 shadow-2xl shadow-amber-500/25 dark:shadow-yellow-500/20 backdrop-blur-sm bg-white/20 dark:bg-black/20">
            <Image
              src="/images/logo.jpg"
              alt="Abu Alkhattab Logo"
              fill
              sizes="(max-width: 768px) 160px, 208px"
              className="object-cover scale-110"
              priority
            />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-amber-800 via-amber-600 to-yellow-600 dark:from-yellow-100 dark:via-yellow-400 dark:to-yellow-500 pb-4 drop-shadow-sm font-cairo tracking-tight"
        >
          {t("title")}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          className="text-lg md:text-2xl text-stone-700 dark:text-zinc-200 max-w-2xl font-semibold tracking-wide mb-12 drop-shadow-xs font-cairo"
        >
          {t("subtitle")}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          className="flex flex-col sm:flex-row gap-5 mb-12"
        >
          {/* Contact Us - WhatsApp */}
          <a
            href="https://wa.me/201156732953"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative px-9 py-4.5 font-black text-stone-950 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 rounded-full overflow-hidden shadow-[0_0_35px_rgba(217,119,6,0.3)] hover:shadow-[0_0_55px_rgba(217,119,6,0.5)] transition-all duration-300 scale-100 hover:scale-105 active:scale-95 text-center min-w-[210px] cursor-pointer"
          >
            <div className="absolute inset-0 w-full h-full bg-white/25 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 rounded-full" />
            <span className="relative z-10 text-lg font-cairo tracking-tight">{t("contactUs")}</span>
          </a>

          {/* Browse Products - Store */}
          <Link
            href="/products"
            className="px-9 py-4.5 font-bold text-stone-800 dark:text-white border-2 border-amber-600/40 hover:border-amber-600 dark:border-yellow-500/40 dark:hover:border-yellow-500 rounded-full hover:bg-amber-500 dark:hover:bg-yellow-500 hover:text-stone-950 dark:hover:text-black transition-all duration-300 transform hover:scale-105 active:scale-95 text-lg font-cairo text-center bg-white/70 dark:bg-black/30 backdrop-blur-md min-w-[210px] shadow-sm cursor-pointer"
          >
            {t("browseProducts")}
          </Link>
        </motion.div>
      </div>

      {/* Decorative Wavy Lines */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-12 flex gap-3"
      >
        <div className="w-16 h-1 bg-amber-500 dark:bg-yellow-500 rounded-full opacity-40 animate-pulse"></div>
        <div className="w-24 h-1 bg-amber-600 dark:bg-yellow-400 rounded-full opacity-60 animate-pulse delay-75"></div>
        <div className="w-16 h-1 bg-amber-700 dark:bg-yellow-600 rounded-full opacity-40 animate-pulse delay-150"></div>
      </motion.div>
    </section>
  );
}
