"use client"

import React from "react"
import { motion } from "framer-motion"
import { ShieldCheck, MessageCircleCode, Zap } from "lucide-react"

const BENEFITS = [
  {
    icon: Zap,
    title: "Balas Otomatis 24/7",
    description: "AI membalas dalam hitungan detik secara natural dan ramah layaknya manusia, bahkan di tengah malam.",
  },
  {
    icon: MessageCircleCode,
    title: "Bisa Dilatih Sesuai Bisnis Anda",
    description: "Cukup upload informasi katalog, FAQ, dan cara berbicara produk Anda. AI akan hafal dalam hitungan detik.",
  },
  {
    icon: ShieldCheck,
    title: "Connect ke WA Hanya 5 Menit",
    description: "Sangat praktis tanpa setup berbelit-belit. Cukup scan QR code dari HP Anda dan asisten AI langsung aktif.",
  },
]

export default function Solution() {
  return (
    <section className="py-20 bg-white dark:bg-slate-950 relative overflow-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-indigo-500 font-bold text-xs uppercase tracking-widest bg-indigo-500/5 px-3 py-1 rounded-full border border-indigo-500/10">
            Solusi Pintar Bisnis Modern
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Kenalkan Sigap.ai — Asisten AI Yang Siap Bekerja Keras Untuk Anda
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Mengotomatiskan pelayanan pelanggan WhatsApp dengan AI tanpa menghilangkan sentuhan manusiawi yang disukai pembeli.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="relative bg-slate-50 dark:bg-slate-900/50 p-8 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col items-center text-center space-y-4 hover:border-indigo-500/20 transition-all"
              >
                <div className="p-4 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-2xl text-white shadow-lg shadow-indigo-500/10">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
