"use client"

import React from "react"
import { motion } from "framer-motion"

const BRANDS = [
  "Butik Rina Fashion",
  "Kopi Nusantara",
  "Hijab Syar'i Mandiri",
  "Batik Solo Cantik",
  "Soto Lamongan Asli",
  "Maju Jaya Elektronik",
  "Toko Roti Lestari",
  "Apotek Sehat Bersama",
]

export default function SocialProof() {
  // We duplicate the list to make a seamless infinite loop
  const duplicatedBrands = [...BRANDS, ...BRANDS]

  return (
    <section className="py-10 border-y border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/30 overflow-hidden">
      <div className="container mx-auto px-4 text-center mb-6">
        <p className="text-xs uppercase tracking-widest font-semibold text-slate-400 dark:text-slate-500">
          Dipercaya oleh 500+ pemilik usaha & UMKM di Indonesia
        </p>
      </div>

      <div className="relative w-full flex overflow-x-hidden">
        {/* Shadow Overlays to give fade-out edge effect */}
        <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white dark:from-slate-950 to-transparent z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white dark:from-slate-950 to-transparent z-10"></div>

        {/* Sliding Track */}
        <motion.div
          className="flex whitespace-nowrap gap-16 py-2"
          animate={{ x: [0, -1000] }}
          transition={{
            repeat: Infinity,
            ease: "linear",
            duration: 25,
          }}
        >
          {duplicatedBrands.map((brand, index) => (
            <span
              key={index}
              className="text-lg font-bold text-slate-400 dark:text-slate-655 hover:text-indigo-500 dark:hover:text-indigo-400 cursor-default transition-colors"
            >
              ⚡ {brand}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
