"use client"

import React from "react"
import { motion } from "framer-motion"
import { QrCode, Brain, Smile } from "lucide-react"

const STEPS = [
  {
    icon: QrCode,
    number: "01",
    title: "Hubungkan WhatsApp",
    description: "Daftar akun gratis, buat sesi baru, dan scan QR code WhatsApp dari HP Anda untuk langsung terhubung.",
  },
  {
    icon: Brain,
    number: "02",
    title: "Latih Asisten AI",
    description: "Upload file FAQ, informasi harga, tata cara order, atau biarkan AI mempelajari website toko Anda.",
  },
  {
    icon: Smile,
    number: "03",
    title: "Aktifkan & Nikmati Hasilnya",
    description: "AI Anda siap membalas semua chat masuk secara instan. Anda bisa santai dan fokus pada pengiriman barang.",
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-white dark:bg-slate-950 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-emerald-500 font-bold text-xs uppercase tracking-widest bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
            Alur Kerja Mudah
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Mulai Gunakan Sigap.ai Dalam 3 Langkah
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Tanpa perlu pemahaman coding. Interface kami didesain sangat intuitif untuk kenyamanan pemilik bisnis online.
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto grid md:grid-cols-3 gap-8">
          {/* Connector line for large screens */}
          <div className="hidden md:block absolute top-1/2 left-12 right-12 h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-12 z-0"></div>

          {STEPS.map((step, idx) => {
            const Icon = step.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                className="relative flex flex-col items-center text-center space-y-4 z-10"
              >
                {/* Step badge */}
                <div className="absolute top-0 right-1/2 translate-x-10 -translate-y-3 font-extrabold text-3xl text-indigo-500/10 dark:text-indigo-400/5 select-none">
                  {step.number}
                </div>

                {/* Circle Icon Container */}
                <div className="h-24 w-24 rounded-full border-4 border-white dark:border-slate-950 bg-slate-50 dark:bg-slate-900 shadow-md flex items-center justify-center text-indigo-650 dark:text-indigo-400 relative">
                  <Icon className="h-10 w-10" />
                </div>

                <h3 className="font-bold text-xl text-slate-900 dark:text-white pt-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                  {step.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
