"use client"

import React, { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Check, X } from "lucide-react"

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false)

  const plans = [
    {
      id: "free",
      name: "Free Trial",
      price: 0,
      description: "Sempurna untuk uji coba & validasi fitur.",
      features: [
        { text: "1 Nomor WhatsApp", active: true },
        { text: "30 Pesan Balasan AI / Bulan", active: true },
        { text: "Tanpa Latih AI (FAQ/File)", active: false },
        { text: "Model Default (Gemini)", active: true },
        { text: "Dengan Watermark Sigap.ai", active: false }, // shown as negative
      ],
      cta: "Mulai Uji Coba",
    },
    {
      id: "starter",
      name: "Starter",
      price: 99000,
      description: "Solusi hemat untuk toko online kecil.",
      features: [
        { text: "1 Nomor WhatsApp", active: true },
        { text: "200 Pesan Balasan AI / Bulan", active: true },
        { text: "Latih AI (FAQ & File)", active: true },
        { text: "Multi-Model Routing", active: true },
        { text: "Tanpa Watermark", active: true },
      ],
      cta: "Pilih Starter",
    },
    {
      id: "pro",
      name: "Pro",
      price: 199000,
      popular: true,
      description: "Terbaik untuk bisnis yang berkembang pesat.",
      features: [
        { text: "3 Nomor WhatsApp", active: true },
        { text: "700 Pesan Balasan AI / Bulan", active: true },
        { text: "Latih AI (FAQ, File, & URL)", active: true },
        { text: "Multi-Model Routing", active: true },
        { text: "Cek Ongkir Otomatis (Biteship)", active: true },
        { text: "Tanpa Watermark", active: true },
      ],
      cta: "Langganan Pro",
    },
    {
      id: "business",
      name: "Business",
      price: 399000,
      description: "Kapasitas penuh untuk skala korporat.",
      features: [
        { text: "10 Nomor WhatsApp", active: true },
        { text: "2000 Pesan Balasan AI / Bulan", active: true },
        { text: "Latih AI (FAQ, File, & URL)", active: true },
        { text: "Multi-Model Routing", active: true },
        { text: "Cek Ongkir Otomatis (Biteship)", active: true },
        { text: "Prioritas Layanan Support", active: true },
      ],
      cta: "Hubungi Business",
    },
  ]

  function formatRupiah(num: number) {
    if (num === 0) return "Rp 0"
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num)
  }

  return (
    <section id="pricing" className="py-20 bg-slate-50 dark:bg-slate-900/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Harga Transparan, Tanpa Biaya Tersembunyi
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Pilih paket bulanan terbaik sesuai kebutuhan volume chat bisnis online Anda.
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center justify-center gap-3 mb-16">
          <span className={`text-sm font-medium ${!isAnnual ? "text-slate-900 dark:text-white" : "text-slate-450"}`}>
            Bulanan
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className="w-12 h-6 bg-slate-205 dark:bg-slate-800 rounded-full p-1 transition-colors relative flex items-center"
            aria-label="Toggle annual pricing"
          >
            <motion.div
              className="h-4 w-4 bg-indigo-600 rounded-full"
              layout
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              style={{ marginLeft: isAnnual ? "24px" : "0px" }}
            />
          </button>
          <span className={`text-sm font-medium ${isAnnual ? "text-slate-900 dark:text-white" : "text-slate-450"} flex items-center gap-1.5`}>
            Tahunan
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 font-extrabold text-[10px] rounded-full">
              Diskon 20%
            </span>
          </span>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto items-stretch">
          {plans.map((plan, idx) => {
            const finalPrice = isAnnual ? plan.price * 12 * 0.8 : plan.price
            const billingPeriod = isAnnual ? "/ tahun" : "/ bulan"

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`relative bg-white dark:bg-slate-900 p-8 rounded-3xl border flex flex-col justify-between transition-all ${
                  plan.popular
                    ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-xl shadow-indigo-650/5 lg:scale-105 z-10"
                    : "border-slate-200/60 dark:border-slate-800/80 shadow-sm hover:shadow-md"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-extrabold text-[10px] tracking-widest px-3 py-1 rounded-full uppercase shadow-md shadow-indigo-600/10">
                    Paling Populer
                  </span>
                )}

                <div>
                  <h3 className="font-extrabold text-xl text-slate-905 dark:text-white">{plan.name}</h3>
                  <p className="text-xs text-slate-450 mt-1.5 min-h-[32px]">{plan.description}</p>

                  {/* Price */}
                  <div className="mt-6 flex items-baseline gap-1 text-slate-900 dark:text-white">
                    <span className="text-3xl font-extrabold">{plan.price === 0 ? "Gratis" : formatRupiah(finalPrice)}</span>
                    {plan.price > 0 && <span className="text-xs text-slate-500">{billingPeriod}</span>}
                  </div>

                  {/* Features List */}
                  <ul className="mt-8 space-y-4 text-sm">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5">
                        {feature.active ? (
                          <Check className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                        ) : (
                          <X className="h-4.5 w-4.5 text-slate-400 dark:text-slate-600 shrink-0 mt-0.5" />
                        )}
                        <span className={feature.active ? "text-slate-650 dark:text-slate-300" : "text-slate-400 dark:text-slate-500 line-through"}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-850">
                  <Link href="/register">
                    <Button
                      className={`w-full font-semibold ${
                        plan.popular
                          ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20"
                          : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white"
                      }`}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
