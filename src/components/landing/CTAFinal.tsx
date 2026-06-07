"use client"

import React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles } from "lucide-react"

export default function CTAFinal() {
  return (
    <section className="py-16 bg-white dark:bg-slate-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto rounded-[32px] overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-indigo-900 px-8 py-16 sm:px-16 sm:py-20 text-center relative shadow-2xl shadow-indigo-650/25 border border-indigo-500/20"
        >
          {/* Decorative shapes */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:3rem_3rem]"></div>
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-96 h-96 bg-indigo-300/10 rounded-full blur-3xl"></div>

          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-white text-xs font-semibold rounded-full border border-white/10">
              <Sparkles className="h-3.5 w-3.5" />
              Mulai Uji Coba Tanpa Risiko
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Siap Mengotomatiskan CS WhatsApp Bisnis Anda?
            </h2>

            <p className="text-indigo-100 text-lg sm:text-xl leading-relaxed">
              Daftar sekarang dan nikmati uji coba gratis 3 hari penuh. Tanpa perlu memasukkan kartu kredit. Cancel kapan saja.
            </p>

            <div className="pt-4">
              <Link href="/register">
                <Button size="lg" className="bg-white hover:bg-slate-50 text-indigo-700 font-bold text-base px-8 py-6 h-auto shadow-xl shadow-black/10">
                  Coba Gratis Sekarang
                  <ArrowRight className="ml-2 h-5 w-5 text-indigo-600" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
