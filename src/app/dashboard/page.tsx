"use client"

import React from "react"
import { useRouter } from "next/navigation"
import PageHeader from "@/components/dashboard/PageHeader"
import StatsCard from "@/components/dashboard/StatsCard"
import { Button } from "@/components/ui/button"
import {
  MessageSquare,
  QrCode,
  BrainCircuit,
  MessageCircle,
  Clock,
  Sparkles,
  ArrowRight,
  CreditCard,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"

const chartData = [
  { name: "Senin", total: 35 },
  { name: "Selasa", total: 48 },
  { name: "Rabu", total: 65 },
  { name: "Kamis", total: 50 },
  { name: "Jumat", total: 80 },
  { name: "Sabtu", total: 110 },
  { name: "Minggu", total: 142 },
]

const recentConversations = [
  {
    name: "Budi Santoso",
    phone: "+6281234567890",
    lastMessage: "Halo, saya mau pesan kopi susu gula aren yang ukuran literan...",
    time: "Baru saja",
    status: "Dibalas AI",
  },
  {
    name: "Siti Rahma",
    phone: "+6285712345678",
    lastMessage: "Apakah besok pagi tokonya buka jam 7?",
    time: "5 menit lalu",
    status: "Dibalas AI",
  },
  {
    name: "Andi Wijaya",
    phone: "+6289912345678",
    lastMessage: "Baik kak, alamat pengiriman sudah saya transfer ya.",
    time: "12 menit lalu",
    status: "Dibalas AI",
  },
  {
    name: "Rina Kartika",
    phone: "+6281123456789",
    lastMessage: "Apakah promo beli 2 gratis 1 masih berlaku?",
    time: "1 jam lalu",
    status: "Manual",
  },
  {
    name: "Hendra Wijaya",
    phone: "+6281323456789",
    lastMessage: "Bisa kirim lewat GoSend hari ini?",
    time: "3 jam lalu",
    status: "Dibalas AI",
  },
]

export default function OverviewPage() {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan Dashboard"
        description="Analisis aktivitas asisten AI WhatsApp Anda hari ini."
      >
        <Button
          onClick={() => router.push("/dashboard/agent")}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
        >
          <Sparkles className="mr-2 h-4 w-4" />
          Latih AI Sekarang
        </Button>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Pesan Hari Ini"
          value="142"
          desc="dari kemarin"
          icon={MessageSquare}
          trend={{ value: "+12.5%", type: "up" }}
        />
        <StatsCard
          title="Kredit Tersisa"
          value="187"
          desc="pesan kuota"
          icon={CreditCard}
          trend={{ value: "Cukup", type: "neutral" }}
        />
        <StatsCard
          title="WhatsApp Terhubung"
          value="2 / 3"
          desc="nomor aktif"
          icon={QrCode}
        />
        <StatsCard
          title="Status AI Agent"
          value="Aktif"
          desc="Gemini 1.5 Flash"
          icon={BrainCircuit}
          trend={{ value: "Lancar", type: "up" }}
        />
      </div>

      {/* Analytics Chart and Quick Actions */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Chart Column */}
        <div className="lg:col-span-8 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Aktivitas Chat Mingguan</h3>
            <p className="text-xs text-slate-455 mt-0.5">Jumlah pesan terkirim otomatis oleh AI agent.</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" fontSize={11} stroke="#94a3b8" tickLine={false} />
                <YAxis fontSize={11} stroke="#94a3b8" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "none",
                    borderRadius: "8px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                  cursor={{ fill: "rgba(99, 102, 241, 0.05)" }}
                />
                <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Column */}
        <div className="lg:col-span-4 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Aksi Cepat</h3>
            <p className="text-xs text-slate-455 mt-0.5">Kelola setup asisten AI secara praktis.</p>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/whatsapp")}
              className="w-full justify-between h-12 rounded-xl text-xs font-bold border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-indigo-500" />
                Connect Nomor WA Baru
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/knowledge")}
              className="w-full justify-between h-12 rounded-xl text-xs font-bold border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-indigo-500" />
                Latih AI Sekarang
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/agent")}
              className="w-full justify-between h-12 rounded-xl text-xs font-bold border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-indigo-500" />
                Test Simulasi Chat
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Conversations Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Percakapan Terbaru</h3>
            <p className="text-xs text-slate-455 mt-0.5">Daftar percakapan terakhir yang direspon oleh asisten AI.</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/dashboard/inbox")}
            className="text-indigo-600 hover:text-indigo-550 dark:text-indigo-400 dark:hover:text-indigo-300 self-start sm:self-center font-semibold text-xs"
          >
            Lihat semua inbox
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                <th className="pb-3 font-semibold">Nama Kontak</th>
                <th className="pb-3 font-semibold">Nomor WhatsApp</th>
                <th className="pb-3 font-semibold hidden md:table-cell">Pesan Terakhir</th>
                <th className="pb-3 font-semibold">Waktu</th>
                <th className="pb-3 font-semibold">Status Balasan</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-650 dark:text-slate-300">
              {recentConversations.map((conv, idx) => (
                <tr key={idx} className="border-b border-slate-50 dark:border-slate-900 last:border-none hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                  <td className="py-4 font-bold text-slate-900 dark:text-slate-100">{conv.name}</td>
                  <td className="py-4">{conv.phone}</td>
                  <td className="py-4 max-w-xs truncate hidden md:table-cell text-slate-450">{conv.lastMessage}</td>
                  <td className="py-4 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {conv.time}
                  </td>
                  <td className="py-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        conv.status === "Dibalas AI"
                          ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {conv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
