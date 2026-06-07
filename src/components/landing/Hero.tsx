"use client"

import React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight, Play, CheckCircle } from "lucide-react"

export default function Hero() {
  const messages = [
    { sender: "customer", text: "Halo, barang ini ready sis?", time: "09:00" },
    { sender: "ai", text: "Halo! Kak! Ready banget ya. Silakan diorder. Mau dikirim hari ini?", time: "09:00", isAi: true },
    { sender: "customer", text: "Bisa bayar COD?", time: "09:01" },
    { sender: "ai", text: "Bisa COD dong! Tinggal kirim nama & alamat lengkap aja ya Kak. Nanti biar langsung diproses.", time: "09:01", isAi: true },
  ]

  return (
    <section className="relative overflow-hidden pt-24 pb-16 lg:pt-32 lg:pb-24 bg-white dark:bg-slate-950">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(99,102,241,0.15),transparent_70%)]"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Text Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-650 dark:text-indigo-400 text-xs font-semibold"
            >
              <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
              WhatsApp AI Customer Service #1 di Indonesia
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight"
            >
              Balas Ribuan Chat WA Otomatis Pakai{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-emerald-500 dark:from-indigo-400 dark:to-emerald-400">
                AI
              </span>{" "}
              — 24/7 Tanpa CS Tambahan
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-slate-650 dark:text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto lg:mx-0 leading-relaxed"
            >
              Latih AI sesuai bisnis Anda, hubungkan ke WhatsApp dalam 5 menit, dan biarkan AI melayani customer serta melakukan closing otomatis bahkan saat Anda tidur.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white text-base font-semibold px-8 py-6 h-auto shadow-xl shadow-indigo-650/20">
                  Mulai Gratis Sekarang
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <a href="#demo" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 text-base font-semibold px-8 py-6 h-auto">
                  <Play className="mr-2 h-4 w-4 fill-current text-indigo-500" />
                  Lihat Demo
                </Button>
              </a>
            </motion.div>

            {/* Quick Benefits */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-4 text-sm text-slate-500 dark:text-slate-450"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                Free Trial 3 Hari
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                Tanpa Kartu Kredit
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                Setup 5 Menit
              </span>
            </motion.div>
          </div>

          {/* Interactive Chat Visual Mockup */}
          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative mx-auto max-w-[360px] rounded-[32px] border-4 border-slate-900 dark:border-slate-800 bg-slate-950 p-3 shadow-2xl shadow-indigo-500/10"
            >
              {/* WhatsApp Interface Wrapper */}
              <div className="overflow-hidden rounded-[24px] bg-slate-900 aspect-[9/16] flex flex-col">
                {/* Header */}
                <div className="bg-slate-850 p-4 border-b border-slate-800 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-indigo-500/20 flex items-center justify-center font-bold text-indigo-400">
                    S
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-white flex items-center gap-1.5">
                      Sigap.ai Agent
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                    </div>
                    <div className="text-[10px] text-slate-450">Aktif & Membalas Otomatis</div>
                  </div>
                </div>

                {/* Message Body */}
                <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-slate-950/90 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:10px_10px]">
                  {messages.map((msg, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.8 + 0.5, duration: 0.4 }}
                      className={`flex flex-col max-w-[85%] ${
                        msg.isAi ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-xs leading-relaxed ${
                          msg.isAi
                            ? "bg-indigo-650 text-white rounded-tr-none"
                            : "bg-slate-800 text-slate-100 rounded-tl-none"
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[9px] text-slate-500 mt-1">{msg.time}</span>
                    </motion.div>
                  ))}

                  {/* Typing Indicator */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 2, delay: 4 }}
                    className="flex gap-1.5 items-center mr-auto bg-slate-800 px-3 py-2 rounded-2xl rounded-tl-none"
                  >
                    <span className="h-1.5 w-1.5 bg-slate-450 rounded-full animate-bounce"></span>
                    <span className="h-1.5 w-1.5 bg-slate-450 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="h-1.5 w-1.5 bg-slate-450 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
