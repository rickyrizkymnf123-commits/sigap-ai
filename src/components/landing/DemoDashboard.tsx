"use client"

import React, { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import {
  Sparkles,
  LayoutDashboard,
  MessageSquare,
  Bot,
  BookOpen,
  QrCode,
  CreditCard,
  Settings,
  HelpCircle,
  TrendingUp,
  MessageCircle,
  HelpCircle as HelpIcon,
} from "lucide-react"

export default function DemoDashboard() {
  const [showTooltip, setShowTooltip] = useState(false)
  const [tooltipText, setTooltipText] = useState("")
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  function triggerTooltip(e: React.MouseEvent, text = "Daftar untuk akses penuh") {
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    // Calculate tooltip position relative to page scroll
    setTooltipPos({
      x: rect.left + rect.width / 2 + window.scrollX,
      y: rect.top - 12 + window.scrollY,
    })
    setTooltipText(text)
    setShowTooltip(true)
    setTimeout(() => setShowTooltip(false), 2000)
  }

  return (
    <section id="demo" className="py-20 bg-slate-550/5 dark:bg-slate-900/40 relative">
      {/* Tooltip render */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            style={{
              position: "absolute",
              left: `${tooltipPos.x}px`,
              top: `${tooltipPos.y}px`,
              transform: "translate(-50%, -100%)",
            }}
            className="z-50 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg border border-indigo-500 whitespace-nowrap"
          >
            {tooltipText}
            {/* Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-0.5 border-4 border-transparent border-t-indigo-600"></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Dashboard Simpel & Powerful
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Pantau performa, atur data pelatihan, dan hubungkan nomor WhatsApp Anda dengan alur kerja yang rapi.
          </p>
        </div>

        {/* Dashboard Mockup Wrapper */}
        <div className="max-w-5xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl relative overflow-hidden">
          {/* Header Bar */}
          <div className="h-12 border-b border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 px-4 flex items-center justify-between">
            {/* Window Dots */}
            <div className="flex gap-1.5 items-center">
              <span className="h-3 w-3 rounded-full bg-rose-500"></span>
              <span className="h-3 w-3 rounded-full bg-amber-500"></span>
              <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
            </div>

            {/* Dashboard Address Bar */}
            <div className="hidden sm:block text-xs bg-slate-200/50 dark:bg-slate-900 px-6 py-1 rounded-md text-slate-500 max-w-xs truncate">
              app.sigap.ai/dashboard
            </div>

            {/* DEMO BADGE */}
            <span className="px-2 py-0.5 bg-indigo-500 text-white font-extrabold text-[10px] tracking-widest rounded uppercase">
              DEMO MODE
            </span>
          </div>

          {/* Main Layout */}
          <div className="flex aspect-[16/9] min-h-[480px]">
            {/* Sidebar */}
            <aside className="w-48 border-r border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 p-3 flex flex-col justify-between hidden sm:flex select-none">
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white px-2">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <span>Sigap.ai</span>
                </div>

                <nav className="space-y-1">
                  {[
                    { icon: LayoutDashboard, label: "Overview" },
                    { icon: MessageSquare, label: "Inbox" },
                    { icon: Bot, label: "AI Agent" },
                    { icon: BookOpen, label: "Knowledge" },
                    { icon: QrCode, label: "WhatsApp" },
                    { icon: CreditCard, label: "Billing" },
                    { icon: Settings, label: "Settings" },
                  ].map((item, index) => {
                    const Icon = item.icon
                    return (
                      <a
                        key={index}
                        href="#"
                        onClick={(e) => triggerTooltip(e)}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                          index === 0
                            ? "bg-indigo-500/10 text-indigo-650 dark:text-indigo-400"
                            : "text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-900"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </a>
                    )
                  })}
                </nav>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 bg-indigo-500/5 dark:bg-indigo-500/5 rounded-xl border border-indigo-500/10 text-[10px]">
                  <div className="text-slate-550 dark:text-slate-400 font-semibold mb-0.5">Kredit Limit</div>
                  <div className="text-indigo-650 dark:text-indigo-400 font-bold">187 / 200 Pesan</div>
                </div>

                <a
                  href="#"
                  onClick={(e) => triggerTooltip(e)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-550 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-900"
                >
                  <HelpCircle className="h-4 w-4" />
                  Bantuan
                </a>
              </div>
            </aside>

            {/* Main Area */}
            <main className="flex-1 bg-white dark:bg-slate-950 p-4 sm:p-6 overflow-y-auto space-y-6">
              {/* Topbar/Breadcrumb */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-850">
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Dashboard Overview</h3>
                  <p className="text-xs text-slate-450">Statistik usaha Kopi Nusantara hari ini</p>
                </div>

                <Button
                  size="sm"
                  onClick={(e) => triggerTooltip(e)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs h-8"
                >
                  + Tambah Nomor WA
                </Button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { title: "Pesan Hari Ini", value: "142", desc: "+12% dari kemarin", trend: "up" },
                  { title: "Kredit Tersisa", value: "187", desc: "Berlaku s/d 30 Jun", trend: "neutral" },
                  { title: "Nomor WhatsApp", value: "2 / 3", desc: "1 Aktif, 1 Scan QR", trend: "neutral" },
                  { title: "Status AI Agent", value: "Aktif", desc: "Gemini 1.5 Flash", trend: "active" },
                ].map((stat, i) => (
                  <div
                    key={i}
                    onClick={(e) => triggerTooltip(e)}
                    className="p-4 rounded-xl border border-slate-100 dark:border-slate-850 hover:border-indigo-500/20 dark:hover:border-indigo-500/20 transition-all cursor-pointer bg-slate-50/50 dark:bg-slate-900/20"
                  >
                    <div className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider">
                      {stat.title}
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                      {stat.value}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">{stat.desc}</div>
                  </div>
                ))}
              </div>

              {/* Chart Mockup & Recent Chats */}
              <div className="grid md:grid-cols-12 gap-4">
                {/* Message Chart visual representation */}
                <div
                  onClick={(e) => triggerTooltip(e)}
                  className="md:col-span-8 p-4 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/20 cursor-pointer"
                >
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-4 flex items-center justify-between">
                    <span>Aktivitas Pesan (7 Hari Terakhir)</span>
                    <span className="text-[10px] text-indigo-500 flex items-center gap-1 font-semibold">
                      <TrendingUp className="h-3 w-3" /> +24% Minggu Ini
                    </span>
                  </h4>
                  {/* Mock chart layout */}
                  <div className="h-28 flex items-end justify-between gap-2 px-2 pt-2">
                    {[35, 48, 65, 50, 80, 110, 142].map((height, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <div
                          className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 dark:from-indigo-500 dark:to-indigo-400/80 rounded-t"
                          style={{ height: `${height}%` }}
                        ></div>
                        <span className="text-[9px] text-slate-500">
                          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent conversations table */}
                <div
                  onClick={(e) => triggerTooltip(e)}
                  className="md:col-span-4 p-4 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/20 cursor-pointer flex flex-col justify-between"
                >
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-3">
                    Percakapan Terbaru
                  </h4>
                  <div className="space-y-3">
                    {[
                      { name: "Budi Santoso", phone: "0812-xxxx-123", time: "Baru saja" },
                      { name: "Siti Rahma", phone: "0857-xxxx-987", time: "5 menit lalu" },
                      { name: "Andi Wijaya", phone: "0899-xxxx-456", time: "12 menit lalu" },
                    ].map((chat, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs py-1">
                        <div>
                          <div className="font-bold text-slate-850 dark:text-slate-200">{chat.name}</div>
                          <div className="text-[10px] text-slate-500">{chat.phone}</div>
                        </div>
                        <span className="text-[9px] text-slate-500">{chat.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>

        {/* CTA below mockup */}
        <div className="text-center mt-12 space-y-4">
          <p className="text-slate-500 dark:text-slate-400">
            Mau mencoba semua fitur di atas secara nyata?
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-xl shadow-indigo-600/15">
              Daftar Gratis Sekarang
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
