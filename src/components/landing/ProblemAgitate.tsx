"use client"

import React from "react"
import { motion } from "framer-motion"
import { AlertCircle, Users, FileX, Flame, TrendingDown } from "lucide-react"

const PAIN_POINTS = [
  {
    icon: AlertCircle,
    title: "Customer Kabur",
    description: "80% pembeli online akan langsung mencari toko lain jika chat mereka tidak dibalas dalam waktu 10 menit.",
    color: "text-rose-500",
    bg: "bg-rose-500/10",
  },
  {
    icon: Users,
    title: "Biaya CS Sangat Mahal",
    description: "Merekrut admin CS membutuhkan gaji bulanan, uang makan, tunjangan libur, hingga THR tahunan.",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    icon: FileX,
    title: "Salah Informasi Produk",
    description: "Admin manusia sering lupa detail katalog produk, salah memberikan info ongkir, atau harga promo.",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: Flame,
    title: "Admin Burnout & Resign",
    description: "Menjawab pertanyaan yang berulang-ulang setiap hari membuat admin lelah, demotivasi, hingga resign.",
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
]

export default function ProblemAgitate() {
  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-900/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Setiap Chat yang Terlewat = Uang yang Hilang
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Mengandalkan tenaga manusia sepenuhnya untuk membalas chat pembeli mendatangkan risiko besar bagi pertumbuhan omzet Anda.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {PAIN_POINTS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/80 shadow-md flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className={`p-3 rounded-2xl inline-block ${item.bg} ${item.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Agitate Stats banner */}
        <div className="mt-16 max-w-4xl mx-auto bg-gradient-to-r from-rose-950 to-indigo-950 p-8 rounded-3xl border border-rose-500/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-rose-950/20">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
              <TrendingDown className="h-5 w-5 text-rose-500 animate-bounce" />
              Kerugian Akibat Respon CS Lambat
            </h3>
            <p className="text-slate-300 text-sm max-w-lg">
              Menurut riset industri, rata-rata konversi penjualan turun hingga 391% jika waktu respon chat bertambah dari 5 menit menjadi 30 menit.
            </p>
          </div>
          <div className="text-center shrink-0">
            <div className="text-4xl font-extrabold text-rose-400">-391%</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">Konversi Closing</div>
          </div>
        </div>
      </div>
    </section>
  )
}
