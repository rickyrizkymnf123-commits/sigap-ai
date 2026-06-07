import React from "react"
import Link from "next/link"
import { Sparkles } from "lucide-react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Left Column: Visual branding - hidden on mobile */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-950 border-r border-slate-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40"></div>
        
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl"></div>

        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white z-10">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span>Sigap<span className="text-indigo-400">.ai</span></span>
        </Link>

        <div className="space-y-6 z-10 max-w-md">
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-200">
            Balas Otomatis, Closing Terus 24/7 Tanpa CS Tambahan.
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            Latih AI Anda sesuai kebutuhan bisnis, hubungkan ke WhatsApp, dan biarkan AI bekerja keras meningkatkan penjualan Anda.
          </p>
        </div>

        <div className="text-sm text-slate-500 z-10">
          &copy; {new Date().getFullYear()} Sigap.ai. All rights reserved.
        </div>
      </div>

      {/* Right Column: Auth Forms */}
      <div className="flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl"></div>
        <div className="w-full max-w-md space-y-8 z-10">
          {children}
        </div>
      </div>
    </div>
  )
}
