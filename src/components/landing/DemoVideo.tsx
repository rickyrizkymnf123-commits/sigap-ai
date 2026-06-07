"use client"

import React, { useState } from "react"
import { motion } from "framer-motion"
import { Play, Sparkles } from "lucide-react"

export default function DemoVideo() {
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-900/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Lihat Sigap.ai Beraksi
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Saksikan bagaimana asisten AI kami membaca konteks, memahami produk Anda, dan melayani pelanggan di WhatsApp layaknya admin profesional.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto aspect-video rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-2xl relative group"
        >
          {/* Decorative gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 z-10"></div>

          {!isPlaying ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 space-y-4">
              <button
                onClick={() => setIsPlaying(true)}
                className="h-20 w-20 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-xl shadow-indigo-600/30 transition-transform group-hover:scale-105"
                aria-label="Play video"
              >
                <Play className="h-8 w-8 fill-current ml-1" />
              </button>
              <span className="text-white font-semibold text-sm tracking-wider uppercase flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Putar Demo 2 Menit
              </span>
            </div>
          ) : (
            <iframe
              className="w-full h-full border-none z-20 relative"
              src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
              title="Sigap.ai Product Demo"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          )}

          {/* Fallback mockup cover image */}
          {!isPlaying && (
            <div className="absolute inset-0 bg-slate-900/60 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center mix-blend-overlay"></div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
