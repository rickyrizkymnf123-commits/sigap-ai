"use client"

import React from "react"
import { motion } from "framer-motion"
import { Star } from "lucide-react"

const TESTIMONIALS = [
  {
    name: "Rina Kartika",
    role: "Owner Rina Fashion Boutique",
    avatar: "R",
    quote: "Omzet butik online kami naik 40% sejak pakai Sigap.ai. Chat customer terjawab kurang dari 5 detik meski jam 2 pagi. Admin kami sekarang fokus packing barang saja.",
  },
  {
    name: "Hendra Wijaya",
    role: "Founder Kopi Nusantara",
    avatar: "H",
    quote: "Sangat terbantu untuk menghandle pesanan katering dan franchise. AI pintar sekali membedakan jenis produk, menjawab FAQ lokasi cabang, dan merespon customer baru.",
  },
  {
    name: "Siti Aisyah",
    role: "Pemilik Hijab Mandiri",
    avatar: "S",
    quote: "Dulu CS kami keteteran dan sering burnout. Sekarang AI menghandle 90% chat pembeli. Hasil integrasi Biteship untuk cek ongkir otomatis sangat akurat dan mempermudah closing.",
  },
]

export default function Testimonials() {
  return (
    <section className="py-20 bg-white dark:bg-slate-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-indigo-500 font-bold text-xs uppercase tracking-widest bg-indigo-500/5 px-3 py-1 rounded-full border border-indigo-500/10">
            Kisah Sukses Pengguna
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Apa Kata Mereka Yang Menggunakan Sigap.ai?
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Ratusan pemilik usaha telah memercayakan otomatisasi WhatsApp CS mereka kepada kami dan berhasil melipatgandakan closing.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {TESTIMONIALS.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              className="bg-slate-50 dark:bg-slate-900/40 p-8 rounded-3xl border border-slate-205 dark:border-slate-800/80 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Stars */}
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3 pt-6 border-t border-slate-200/50 dark:border-slate-800/50 mt-6">
                <div className="h-10 w-10 rounded-full bg-indigo-500/20 text-indigo-550 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                  {item.avatar}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.name}</h4>
                  <p className="text-[10px] text-slate-500">{item.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
