"use client";

import { useTheme } from "@/store/useTheme";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ThemeToggleProps {
  className?: string;
  showText?: boolean;
}

export default function ThemeToggle({ className = "", showText = false }: ThemeToggleProps) {
  const { theme, toggleTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "dark") {
        setTheme("dark");
        document.documentElement.classList.add("dark");
      } else {
        setTheme("light");
        document.documentElement.classList.remove("dark");
      }
    } catch (_) {}
  }, [setTheme]);

  if (!mounted) {
    return (
      <div className={`p-2.5 rounded-full border border-stone-200 dark:border-white/10 bg-stone-100 dark:bg-white/5 w-10 h-10 ${className}`} />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={isDark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
      title={isDark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
      className={`relative inline-flex items-center gap-2 p-2.5 rounded-full border transition-all duration-300 cursor-pointer ${
        isDark
          ? "bg-white/5 hover:bg-white/10 border-white/10 text-yellow-400 hover:text-yellow-300 ring-offset-zinc-950"
          : "bg-amber-50 hover:bg-amber-100/80 border-amber-200/80 text-amber-700 hover:text-amber-800 shadow-xs ring-offset-white"
      } focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${className}`}
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="sun"
              initial={{ rotate: -90, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center text-yellow-400"
            >
              <Sun size={20} strokeWidth={2.2} />
            </motion.div>
          ) : (
            <motion.div
              key="moon"
              initial={{ rotate: 90, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -90, scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center text-amber-700"
            >
              <Moon size={20} strokeWidth={2.2} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showText && (
        <span className="font-medium text-sm font-cairo">
          {isDark ? "الوضع الفاتح" : "الوضع الداكن"}
        </span>
      )}
    </button>
  );
}
