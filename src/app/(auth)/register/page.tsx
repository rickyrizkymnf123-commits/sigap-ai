"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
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
import { Loader2, Lock, Mail, User } from "lucide-react"

const registerSchema = z.object({
  fullName: z.string().min(2, { message: "Nama lengkap minimal 2 karakter." }),
  email: z.string().email({ message: "Format email tidak valid." }),
  password: z
    .string()
    .min(8, { message: "Password minimal 8 karakter." })
    .regex(/[A-Z]/, { message: "Password harus memiliki minimal satu huruf besar." })
    .regex(/[0-9]/, { message: "Password harus memiliki minimal satu angka." }),
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  })

  async function onSubmit(data: RegisterFormValues) {
    setIsLoading(true)
    try {
      const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
      if (isPlaceholder && process.env.NODE_ENV === "development") {
        document.cookie = "sb-mock-session=true; path=/; max-age=3600"
        toast.success("Registrasi Berhasil (Mock Mode)!", {
          description: "Mengarahkan Anda ke dashboard...",
        })
        router.push("/dashboard")
        router.refresh()
        return
      }

      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        toast.error("Gagal Mendaftar", {
          description: error.message || "Terjadi kesalahan saat pendaftaran.",
        })
        return
      }

      toast.success("Registrasi Berhasil!", {
        description: "Silakan cek kotak masuk email Anda untuk verifikasi.",
      })
      router.push("/verify-email")
    } catch (err) {
      toast.error("Terjadi Kesalahan", {
        description: "Silakan coba lagi beberapa saat lagi.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleGoogleLogin() {
    setIsGoogleLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        toast.error("Gagal Masuk via Google", {
          description: error.message,
        })
      }
    } catch (err) {
      toast.error("Terjadi Kesalahan", {
        description: "Gagal menghubungkan ke Google Auth.",
      })
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center lg:text-left">
        <h2 className="text-3xl font-extrabold tracking-tight text-white">
          Daftar Akun Baru
        </h2>
        <p className="text-slate-400">
          Mulai gratis 3 hari sekarang. Tanpa memerlukan kartu kredit.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-300">Nama Lengkap</FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <Input
                      placeholder="Nama Lengkap Anda"
                      className="pl-10 bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus-visible:ring-indigo-500 focus-visible:ring-offset-slate-950"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-rose-400 text-xs" />
              </FormItem>
            )}
          />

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

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-300">Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <Input
                      type="password"
                      placeholder="Minimal 8 karakter, 1 angka & 1 huruf besar"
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
            disabled={isLoading || isGoogleLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mendaftarkan...
              </>
            ) : (
              "Mulai Uji Coba Gratis"
            )}
          </Button>
        </form>
      </Form>

      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-800" />
        </div>
        <span className="relative px-3 bg-slate-950 text-xs uppercase text-slate-500">
          Atau lanjutkan dengan
        </span>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full border-slate-850 hover:border-slate-800 bg-slate-900 hover:bg-slate-900/80 text-slate-200"
        onClick={handleGoogleLogin}
        disabled={isLoading || isGoogleLoading}
      >
        {isGoogleLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" width="24" height="24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
        )}
        Daftar dengan Google
      </Button>

      <div className="text-center text-sm text-slate-400">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="text-indigo-400 hover:text-indigo-300 font-semibold hover:underline"
        >
          Masuk Sekarang
        </Link>
      </div>
    </div>
  )
}
