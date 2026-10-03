"use client";

import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { HeartHandshake, Award, Clock } from "lucide-react";

export default function About() {
  const t = useTranslations("home.about");
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <section className="py-24 relative overflow-hidden bg-[#f5f0e8]/50 dark:bg-black text-stone-900 dark:text-white transition-colors duration-300">
      {/* Background elegant lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[30vh] h-[30vh] bg-amber-500/10 dark:bg-yellow-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[30vh] h-[30vh] bg-orange-400/10 dark:bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Image & Logo Composition */}
          <motion.div
            initial={{ opacity: 0, x: locale === "ar" ? 50 : -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex justify-center"
          >
            <div className="relative w-full max-w-md aspect-square rounded-[2.5rem] p-1 bg-linear-to-tr from-amber-600 via-amber-400 to-yellow-300 dark:from-yellow-600 dark:via-yellow-400 dark:to-transparent shadow-xl">
              <div className="w-full h-full bg-white dark:bg-zinc-950 rounded-[2.3rem] overflow-hidden relative flex items-center justify-center p-8 transition-colors duration-300">
                {/* Logo backdrop */}
                <Image
                  src="/images/logo.jpg"
                  alt={t("title")}
                  fill
                  sizes="450px"
                  className="object-cover opacity-15 dark:opacity-30 scale-125 blur-sm"
                />
                <div className="relative z-10 w-64 h-64 rounded-full overflow-hidden border-4 border-amber-500/80 dark:border-yellow-500/80 shadow-[0_0_40px_rgba(217,119,6,0.25)] dark:shadow-[0_0_50px_rgba(234,179,8,0.3)]">
                  <Image
                    src="/images/logo.jpg"
                    alt={t("title")}
                    fill
                    sizes="256px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: locale === "ar" ? -50 : 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="flex flex-col space-y-8"
          >
            <div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-stone-900 dark:text-white mb-4 inline-block font-cairo tracking-tight">
                {t("title")}
              </h2>
              <div className="w-20 h-1.5 bg-amber-500 dark:bg-yellow-500 rounded-full" />
            </div>

            <p className="text-lg md:text-2xl text-stone-700 dark:text-gray-300 leading-relaxed font-normal">
              {t("p1")}
            </p>

            <p className="text-lg md:text-2xl text-amber-900/90 dark:text-yellow-100/90 leading-relaxed font-semibold italic bg-amber-500/10 dark:bg-yellow-500/10 p-5 rounded-2xl border-s-4 border-amber-500 dark:border-yellow-500">
              {t("p2")}
            </p>

            {/* Quick Stats/Features */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-6 border-t border-stone-200 dark:border-white/10">
              <div className="flex flex-col gap-2">
                <Clock className="text-amber-600 dark:text-yellow-500" size={32} />
                <span className="font-bold text-stone-800 dark:text-white">{t("stats.experience")}</span>
              </div>
              <div className="flex flex-col gap-2">
                <Award className="text-amber-700 dark:text-cyan-400" size={32} />
                <span className="font-bold text-stone-800 dark:text-white">{t("stats.quality")}</span>
              </div>
              <div className="flex flex-col gap-2">
                <HeartHandshake className="text-rose-600 dark:text-rose-400" size={32} />
                <span className="font-bold text-stone-800 dark:text-white">{t("stats.handmade")}</span>
              </div>
            </div>

          </motion.div>

        </div>
      </div>
    </section>
  );
}
