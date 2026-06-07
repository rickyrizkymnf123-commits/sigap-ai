"use client"

import React from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const FAQS = [
  {
    q: "Apakah Sigap.ai resmi dan aman digunakan dengan WhatsApp?",
    a: "Ya, Sigap.ai menggunakan integrasi WAHA yang meniru protokol komunikasi web standar secara aman sehingga meminimalisir risiko ban nomor WhatsApp Anda. Sangat direkomendasikan menggunakan nomor khusus bisnis.",
  },
  {
    q: "Bagaimana cara melatih AI sesuai bisnis saya?",
    a: "Anda cukup masuk ke menu Knowledge Base pada dashboard, lalu menuliskan FAQ manual, mengunggah file katalog (PDF/Word/Gambar), atau menempelkan link URL website toko online Anda untuk dipelajari oleh asisten AI.",
  },
  {
    q: "Berapa lama setup awal yang dibutuhkan?",
    a: "Sangat cepat! Kurang dari 5 menit. Cukup buat akun baru, scan QR code WhatsApp, tulis nama bisnis Anda beserta ringkasan produk, lalu asisten AI langsung siap menjawab chat pembeli.",
  },
  {
    q: "Apakah AI bisa mengirim gambar dan voice note?",
    a: "Ya! Di versi Pro dan Business, Anda dapat melatih AI dengan menyertakan media/gambar produk yang diberi label khusus, sehingga AI dapat mengirimkannya langsung ke customer. Kami juga memiliki transkriptor suara otomatis.",
  },
  {
    q: "Apa yang terjadi jika kredit habis?",
    a: "Jika kuota bulanan atau kredit tambahan Anda habis, asisten AI akan berhenti membalas chat secara otomatis. Anda akan menerima notifikasi via in-app/email dan dapat melakukan Top Up paket kredit kapan saja.",
  },
  {
    q: "Bisa kah saya menghubungkan lebih dari 1 nomor WA?",
    a: "Tentu saja! Jumlah nomor WhatsApp yang dapat terhubung disesuaikan dengan paket langganan Anda (Starter: 1 nomor, Pro: hingga 3 nomor, Business: hingga 10 nomor).",
  },
  {
    q: "Apakah data pelanggan saya aman?",
    a: "Keamanan data Anda adalah prioritas kami. Semua data percakapan pelanggan dan custom API Keys yang Anda simpan di platform kami dienkripsi menggunakan protokol militer AES-256.",
  },
  {
    q: "Bagaimana cara upgrade atau ganti plan?",
    a: "Anda dapat menekan tombol upgrade pada dashboard Billing, lalu memilih paket langganan bulanan atau tahunan baru dan melakukan pembayaran melalui Midtrans. Perubahan plan akan langsung aktif seketika.",
  },
]

export default function FAQ() {
  return (
    <section id="faq" className="py-20 bg-white dark:bg-slate-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Pertanyaan Yang Sering Diajukan
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Temukan jawaban cepat untuk pertanyaan umum tentang layanan, performa AI, dan sistem keamanan platform Sigap.ai.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {FAQS.map((faq, idx) => (
              <AccordionItem
                value={`item-${idx}`}
                key={idx}
                className="border border-slate-200/60 dark:border-slate-800/80 rounded-2xl px-6 bg-slate-50/50 dark:bg-slate-900/10"
              >
                <AccordionTrigger className="text-left font-bold text-slate-900 dark:text-white hover:no-underline text-base py-4">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
