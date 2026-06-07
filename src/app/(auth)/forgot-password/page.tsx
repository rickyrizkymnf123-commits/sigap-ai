"use client"

import React, { useState } from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { toast } from "sonner"
import { ArrowLeft, KeyRound, Loader2, Mail } from "lucide-react"

const forgotSchema = z.object({
  email: z.string().email({ message: "Format email tidak valid." }),
})

type ForgotFormValues = z.infer<typeof forgotSchema>

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: "",
    },
  })

  async function onSubmit(data: ForgotFormValues) {
    setIsLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (error) {
        toast.error("Gagal Mengirim", {
          description: error.message || "Terdapat kendala saat mengirim email reset.",
        })
        return
      }

      toast.success("Tautan Dikirim!", {
        description: "Silakan periksa kotak masuk email Anda untuk mengatur ulang sandi.",
      })
    } catch (err) {
      toast.error("Terjadi Kesalahan", {
        description: "Silakan coba lagi beberapa saat lagi.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <div className="flex justify-center lg:justify-start mb-2">
          <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400">
            <KeyRound className="h-8 w-8" />
          </div>
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">
          Lupa Kata Sandi?
        </h2>
        <p className="text-slate-400">
          Masukkan email Anda untuk menerima tautan pengaturan ulang kata sandi.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-300">Email</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <Input
                      placeholder="nama@email.com"
                      className="pl-10 bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus-visible:ring-indigo-500 focus-visible:ring-offset-slate-950"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-rose-400 text-xs" />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/20"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              "Kirim Tautan Atur Ulang"
            )}
          </Button>
        </form>
      </Form>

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
  )
}
