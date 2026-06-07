"use client"

import React from "react"
import { motion } from "framer-motion"
import { Bot, BookOpen, BrainCircuit, Truck, Inbox, Wand2 } from "lucide-react"

const FEATURES = [
  {
    icon: Bot,
    title: "🤖 Auto Reply AI",
    description: "Balas chat pelanggan secara instan, ramah, dan solutif selama 24 jam non-stop.",
  },
  {
    icon: BookOpen,
    title: "📚 Training AI Mudah",
    description: "Latih AI Anda dengan mengupload FAQ, file PDF/Word, link website, atau foto katalog produk.",
  },
  {
    icon: BrainCircuit,
    title: "🧠 Multi-Model AI",
    description: "Hubungkan model AI terbaik sesuai budget Anda: GPT-4o, Gemini Pro, Claude, atau default platform.",
  },
  {
    icon: Truck,
    title: "📦 Cek Ongkir Otomatis",
    description: "Integrasi ekspedisi lokal terkemuka. AI dapat menghitung biaya ongkir langsung di dalam percakapan chat.",
  },
  {
    icon: Inbox,
    title: "💬 Inbox Terpusat",
    description: "Pantau dan kendalikan semua chat pelanggan serta nomor WhatsApp Anda melalui satu dashboard terpadu.",
  },
  {
    icon: Wand2,
    title: "✨ Tombol Sakti",
    description: "Tulis ringkasan usaha Anda, dan AI kami akan merancang system prompt yang sempurna secara otomatis.",
  },
]

export default function Features() {
  return (
    <section id="features" className="py-20 bg-slate-50 dark:bg-slate-900/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Semua yang Bisnis Anda Butuhkan Ada di Sini
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Fitur terlengkap untuk membantu otomatisasi penjualan dan operasional bisnis online Anda dari satu aplikasi dashboard.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm hover:shadow-lg dark:hover:border-indigo-500/20 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="p-3 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-2xl inline-block text-indigo-500">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-xl text-slate-900 dark:text-white">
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
      </div>
    </section>
  )
}
