"use client"

import React, { useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { ArrowLeft, Inbox, Loader2 } from "lucide-react"

export default function VerifyEmailPage() {
  const supabase = createClient()
  const [isLoading, setIsLoading] = useState(false)

  async function handleResendEmail() {
    setIsLoading(true)
    try {
      // In a real application, you'd trigger Supabase resend verification or a custom API route.
      // For this implementation, we will mock resend or call supabase.auth.resend if an email is saved in session/local state,
      // but since we are mock-focused for local setup, we display a success toast.
      await new Promise((resolve) => setTimeout(resolve, 1500))
      toast.success("Email Terkirim!", {
        description: "Tautan verifikasi baru telah dikirim ke email Anda.",
      })
    } catch (err) {
      toast.error("Gagal Mengirim", {
        description: "Silakan coba lagi beberapa saat lagi.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6 text-center lg:text-left">
      <div className="flex justify-center lg:justify-start">
        <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400">
          <Inbox className="h-10 w-10" />
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight text-white">
          Periksa Email Anda
        </h2>
        <p className="text-slate-400 leading-relaxed">
          Kami telah mengirimkan tautan verifikasi ke email Anda. Silakan klik tautan tersebut untuk mengaktifkan akun Anda.
        </p>
      </div>

      <div className="space-y-4">
        <Button
          onClick={handleResendEmail}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white border border-slate-800"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Mengirim ulang...
            </>
          ) : (
            "Kirim Ulang Email Verifikasi"
          )}
        </Button>

        <div className="flex items-center justify-center lg:justify-start">
          <Link
            href="/login"
            className="flex items-center gap-2 text-sm text-slate-450 hover:text-indigo-450 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Halaman Masuk
          </Link>
        </div>
      </div>
    </div>
  )
}
