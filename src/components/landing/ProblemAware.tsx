"use client"

import React from "react"
import { motion } from "framer-motion"
import { AlertTriangle, Clock, TrendingUp } from "lucide-react"

export default function ProblemAware() {
  return (
    <section className="py-20 bg-white dark:bg-slate-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          {/* Text/Story Column */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 text-rose-500 dark:text-rose-400 text-xs font-semibold rounded-full border border-rose-500/10">
              <AlertTriangle className="h-3.5 w-3.5" />
              Siklus Masalah Bisnis Online
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Usaha Anda Terus Berkembang... Tapi Admin CS Mulai Keteteran?
            </h2>

            <p className="text-slate-650 dark:text-slate-400 text-lg leading-relaxed">
              Mendapatkan banyak leads dan chat masuk adalah impian setiap pemilik usaha. Namun, kebahagiaan itu sering sirna saat Anda melihat ratusan chat menumpuk tanpa jawaban.
            </p>

            <p className="text-slate-650 dark:text-slate-400 text-lg leading-relaxed">
              Admin Anda burnout, membalas chat asal-asalan karena lelah, atau bahkan membiarkan chat pelanggan dingin berjam-jam. Pelanggan kecewa dan akhirnya membeli dari kompetitor yang membalas lebih cepat.
            </p>
          </div>

          {/* Visual Column */}
          <div className="relative flex justify-center">
            {/* Glowing Backdrop */}
            <div className="absolute inset-0 bg-rose-500/5 dark:bg-rose-500/5 rounded-full blur-3xl"></div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative p-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl w-full max-w-sm"
            >
              <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 text-sm uppercase tracking-wider text-slate-400">
                <TrendingUp className="h-4 w-4 text-indigo-500" />
                Dilema Pertumbuhan Usaha
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-indigo-500/5 dark:bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                  <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
                    <TrendingUp className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                      Iklan & Promo Naik
                    </h4>
                    <p className="text-xs text-slate-500">Omzet dan prospek meningkat pesat.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-rose-500/5 dark:bg-rose-500/5 rounded-2xl border border-rose-500/10">
                  <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500">
                    <Clock className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                      Waktu Balas Chat Melambat
                    </h4>
                    <p className="text-xs text-slate-500">Rata-rata balas chat di atas 45 menit.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-850 rounded-2xl border border-slate-800">
                  <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
                    <AlertTriangle className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-200">
                      Penjualan Menurun
                    </h4>
                    <p className="text-xs text-slate-400">Customer pergi karena tidak sabar menunggu.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
