"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "../../../i18n/routing";
import { useState, useEffect } from "react";

export const HERO_SLIDES = [
  "/images/slide1.jpg",
  "/images/slide2.jpg",
  "/images/slide3.jpg",
  "/images/slide4.jpg",
  "/images/slide5.jpg",
  "/images/slide8.jpg",
  "/images/slide9.jpg",
  "/images/slide10.jpg",
  "/images/slide11.jpg",
  "/images/slide12.jpg",
  "/images/slide13.jpg",
  "/images/slide14.jpg",
  "/images/slide15.jpg",
  "/images/slide16.jpg",
  "/images/slide17.jpg",
  "/images/slide18.jpg",
  "/images/slide19.jpg",
  "/images/slide20.jpg",
  "/images/slide21.jpg",
  "/images/slide22.jpg",
  "/images/slide23.jpg",
] as const;

export default function Hero({
  initialSlides,
}: {
  initialSlides?: string[];
}) {
  const t = useTranslations("home");
  const slides =
    initialSlides && initialSlides.length > 0 ? initialSlides : [...HERO_SLIDES];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [mounted, setMounted] = useState(false);

  const nextSlide = (currentSlide + 1) % slides.length;

  useEffect(() => {
    setMounted(true);

    let timer: ReturnType<typeof setInterval> | null = null;

    const startTimer = () => {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      } else {
        startTimer();
      }
    };

    startTimer();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [slides.length]);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#faf8f5] dark:bg-black text-stone-900 dark:text-white transition-colors duration-300">
      {/* Background Slider */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={slides[currentSlide]}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Image
              src={slides[currentSlide]}
              alt="Abu Alkhattab Perfumes"
              fill
              sizes="100vw"
              quality={75}
              className="object-cover object-center opacity-90 dark:opacity-65"
              priority={currentSlide === 0}
              fetchPriority={currentSlide === 0 ? "high" : "auto"}
            />
          </motion.div>
        </AnimatePresence>

        {/* Preload ONLY the next upcoming slide after hydration for instant, zero-lag transitions */}
        {mounted && slides.length > 1 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-0 pointer-events-none -z-10"
          >
            <Image
              key={`preload-${slides[nextSlide]}`}
              src={slides[nextSlide]}
              alt=""
              fill
              sizes="100vw"
              quality={75}
              loading="eager"
              className="object-cover object-center"
            />
          </div>
        )}

        {/* Overlay Gradient: subtle cinematic contrast directly on photo */}
        <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-b from-black/50 via-black/25 to-[#faf8f5] dark:from-black/80 dark:via-black/40 dark:to-black transition-colors duration-300" />
      </div>

      {/* Decorative Warm Blurs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-1">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-amber-500/10 dark:bg-yellow-500/10 blur-[130px]" />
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
          <div className="relative w-40 h-40 md:w-52 md:h-52 rounded-full overflow-hidden border-4 border-amber-400/80 shadow-[0_0_45px_rgba(217,119,6,0.4)] backdrop-blur-xs bg-black/30">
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
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold pb-4 font-cairo tracking-tight"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-100 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
            {t("title")}
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          className="text-lg md:text-2xl text-stone-100 max-w-2xl font-bold tracking-wide mb-10 font-cairo drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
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
            className="group relative px-9 py-4.5 font-black text-stone-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-full overflow-hidden shadow-[0_0_35px_rgba(217,119,6,0.4)] hover:shadow-[0_0_55px_rgba(217,119,6,0.6)] transition-all duration-300 scale-100 hover:scale-105 active:scale-95 text-center min-w-[210px] cursor-pointer"
          >
            <div className="absolute inset-0 w-full h-full bg-white/25 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 rounded-full" />
            <span className="relative z-10 text-lg font-cairo tracking-tight">{t("contactUs")}</span>
          </a>

          {/* Browse Products - Store */}
          <Link
            href="/products"
            className="px-9 py-4.5 font-bold text-white border-2 border-amber-400/60 hover:border-amber-400 rounded-full hover:bg-amber-500 hover:text-stone-950 transition-all duration-300 transform hover:scale-105 active:scale-95 text-lg font-cairo text-center bg-black/40 backdrop-blur-sm min-w-[210px] shadow-lg cursor-pointer"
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
