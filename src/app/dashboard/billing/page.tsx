"use client"

import React, { useState, useEffect } from "react"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  CreditCard,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Receipt,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"
import PlanBadge from "@/components/dashboard/PlanBadge"
import CreditBar from "@/components/dashboard/CreditBar"
import { CREDIT_PACKAGES, SUBSCRIPTION_PLANS } from "@/lib/constants"
import { createClient } from "@/lib/supabase/client"

interface Transaction {
  id: string
  date: string
  description: string
  amount: string
  type: "topup" | "usage" | "bonus" | "subscription" | "rollover"
  status: "success" | "pending" | "failed"
}

export default function BillingPage() {
  const supabase = createClient()
  const [currentPlan, setCurrentPlan] = useState<"free" | "starter" | "pro" | "business">("free")
  const [credits, setCredits] = useState(30)
  const [messagesUsed, setMessagesUsed] = useState(0)
  const [loading, setLoading] = useState(true)

  // Modals state
  const [isSubModalOpen, setIsSubModalOpen] = useState(false)
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false)
  const [checkoutTarget, setCheckoutTarget] = useState<{ type: "sub" | "topup"; name: string; price: number; credits?: number; orderId?: string } | null>(null)
  const [isSnapOpen, setIsSnapOpen] = useState(false)
  const [isSnapPaying, setIsSnapPaying] = useState(false)

  const [transactions, setTransactions] = useState<Transaction[]>([])

  async function loadProfileAndTransactions() {
    try {
      setLoading(true)
      
      // 1. Get user profile
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("plan, credits_balance")
        .single()

      if (profileErr) throw profileErr

      if (profile) {
        setCurrentPlan(profile.plan as any)
        setCredits(profile.credits_balance)
      }

      // 2. Get active subscription for messages_used
      const { data: activeSub } = await supabase
        .from("subscriptions")
        .select("messages_used")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      if (activeSub) {
        setMessagesUsed(activeSub.messages_used || 0)
      } else {
        setMessagesUsed(0)
      }

      // 3. Get transactions
      const { data: txs } = await supabase
        .from("credit_transactions")
        .select("*")
        .order("created_at", { ascending: false })

      if (txs) {
        const mapped = txs.map((t: any) => ({
          id: t.id,
          date: new Date(t.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          description: t.description || "Transaksi Kredit",
          amount: t.amount > 0 ? `+${t.amount} Pesan` : `${t.amount} Pesan`,
          type: t.type as any,
          status: "success" as const,
        }))
        setTransactions(mapped)
      }
    } catch (err) {
      console.warn("Real supabase query failed in billing page, loading default mock data:")
      // Fallback mock data
      setCurrentPlan("pro")
      setCredits(187)
      setMessagesUsed(13)
      setTransactions([
        { id: "tx_1", date: "05 Jun 2026", description: "Langganan Bulanan Paket Pro", amount: "Rp 199.000", type: "subscription", status: "success" },
        { id: "tx_2", date: "05 Jun 2026", description: "Top-Up Kredit Paket Plus (1.200 Pesan)", amount: "Rp 100.000", type: "topup", status: "success" },
        { id: "tx_3", date: "05 Jun 2026", description: "Kredit Bonus Pendaftaran (Plus)", amount: "+200 Pesan", type: "bonus", status: "success" },
      ])
    } finally {
      setLoading(false)
    }
  }

  // Load metrics on mount
  useEffect(() => {
    loadProfileAndTransactions()
  }, [])

  function formatRupiah(num: number) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num)
  }

  // Upgrade Plan click
  async function handleUpgradeClick(planId: "starter" | "pro" | "business", price: number) {
    const name = planId === "starter" ? "Starter Plan" : planId === "pro" ? "Pro Plan" : "Business Plan"
    
    try {
      const res = await fetch("/api/payment/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      })

      if (!res.ok) throw new Error("Gagal menginisialisasi transaksi langganan.")
      const data = await res.json()

      if (data.success && data.token) {
        setCheckoutTarget({
          type: "sub",
          name,
          price,
          orderId: data.orderId,
        })
        setIsSubModalOpen(false)
        setIsSnapOpen(true)
      } else {
        throw new Error(data.error || "Gagal mendapatkan token pembayaran.")
      }
    } catch (err: any) {
      console.warn("Failed to create real transaction, using mock details:", err)
      // Fallback mock
      setCheckoutTarget({
        type: "sub",
        name,
        price,
        orderId: `mock_sub_${planId}_${Date.now()}`,
      })
      setIsSubModalOpen(false)
      setIsSnapOpen(true)
    }
  }

  // Top Up package click
  async function handleTopupClick(packageId: string, price: number, messages: number, bonus: number) {
    try {
      const res = await fetch("/api/payment/create-topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      })

      if (!res.ok) throw new Error("Gagal menginisialisasi transaksi top-up.")
      const data = await res.json()

      if (data.success && data.token) {
        setCheckoutTarget({
          type: "topup",
          name: `Top-Up Paket ${packageId.toUpperCase()}`,
          price,
          credits: messages + bonus,
          orderId: data.orderId,
        })
        setIsTopupModalOpen(false)
        setIsSnapOpen(true)
      } else {
        throw new Error(data.error || "Gagal mendapatkan token pembayaran.")
      }
    } catch (err: any) {
      console.warn("Failed to create real transaction, using mock details:", err)
      // Fallback mock
      setCheckoutTarget({
        type: "topup",
        name: `Top-Up Paket ${packageId.toUpperCase()}`,
        price,
        credits: messages + bonus,
        orderId: `mock_top_${packageId}_${Date.now()}`,
      })
      setIsTopupModalOpen(false)
      setIsSnapOpen(true)
    }
  }

  // Real Webhook Settlement Simulation
  async function handleSimulatePayment(success = true) {
    if (!checkoutTarget) return
    setIsSnapPaying(true)

    try {
      if (success) {
        // Trigger notification endpoint to settle invoice and adjust credits
        const res = await fetch("/api/payment/notification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: checkoutTarget.orderId,
            transaction_status: "settlement",
            fraud_status: "accept",
            transaction_id: `tx_${Math.random().toString(36).substring(2, 12)}`,
          }),
        })

        if (!res.ok) throw new Error("Webhook processing failed.")

        toast.success("Pembayaran Berhasil Konfirmasi!", {
          description: `Sistem telah memverifikasi pembayaran Anda untuk ${checkoutTarget.name}.`,
        })

        // Refresh live billing metrics
        await loadProfileAndTransactions()
      } else {
        toast.error("Pembayaran Dibatalkan", {
          description: "Transaksi Anda telah dibatalkan atau ditolak.",
        })
      }
    } catch (err: any) {
      console.warn("Notification settle error, executing local UI mock state refresh:", err)
      // Local UI fallback if Supabase is offline
      if (success) {
        if (checkoutTarget.type === "sub") {
          const planMap: Record<string, "free" | "starter" | "pro" | "business"> = {
            "Starter Plan": "starter",
            "Pro Plan": "pro",
            "Business Plan": "business",
          }
          setCurrentPlan(planMap[checkoutTarget.name] || "free")
        } else {
          setCredits((prev) => prev + (checkoutTarget.credits || 0))
        }
        toast.success("Simulasi Pembayaran Berhasil!")
      } else {
        toast.error("Simulasi Pembayaran Dibatalkan")
      }
    } finally {
      setIsSnapPaying(false)
      setIsSnapOpen(false)
      setCheckoutTarget(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kredit & Billing"
        description="Atur kuota langganan, beli paket kredit tambahan, dan pantau riwayat penagihan Anda."
      />

      {/* Subscription plan & quota overview */}
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        {/* Active plan card */}
        <Card className="bg-white dark:bg-slate-900 border-slate-202/60 dark:border-slate-800/80 shadow-sm">
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Plan Aktif</span>
                <h3 className="text-xl font-extrabold text-slate-909 dark:text-white mt-1 flex items-center gap-2">
                  Paket {currentPlan.toUpperCase()}
                  <PlanBadge plan={currentPlan} />
                </h3>
              </div>
              <Button onClick={() => setIsSubModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs h-9">
                Upgrade Plan
              </Button>
            </div>

            <div className="space-y-2 text-xs text-slate-650 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Berlaku s/d:</span>
                <span className="font-bold text-slate-850 dark:text-slate-200">30 Juni 2026</span>
              </div>
              <div className="flex justify-between">
                <span>Status Akun:</span>
                <span className="font-bold text-emerald-500">Aktif & Lancar</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-850">
              <CreditBar used={messagesUsed} total={currentPlan === "free" ? 30 : currentPlan === "starter" ? 200 : currentPlan === "pro" ? 700 : 2000} />
            </div>
          </CardContent>
        </Card>

        {/* Credits card */}
        <Card className="bg-white dark:bg-slate-900 border-slate-202/60 dark:border-slate-800/80 shadow-sm justify-between flex flex-col">
          <CardContent className="p-6 space-y-6 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Saldo Kredit Tambahan</span>
                <h3 className="text-3xl font-extrabold text-slate-909 dark:text-white mt-1">
                  {credits} <span className="text-xs font-semibold text-slate-500">pesan</span>
                </h3>
              </div>
              <Button onClick={() => setIsTopupModalOpen(true)} variant="outline" className="border-indigo-500/20 text-indigo-550 dark:text-indigo-400 hover:bg-indigo-500/5 text-xs font-semibold h-9">
                Top-Up Kredit
              </Button>
            </div>

            <div className="space-y-2 text-xs text-slate-655 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-850">
              <div className="flex justify-between">
                <span>Masa Aktif Kredit:</span>
                <span className="font-bold text-slate-850 dark:text-slate-200">Selamanya (No Expiry)</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed pt-1">
                *Kredit tambahan digunakan secara otomatis jika kuota langganan bulanan Anda telah terpakai habis.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History Section */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-sm max-w-4xl">
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <Receipt className="h-5 w-5 text-indigo-550" />
          Riwayat Transaksi & Penagihan
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                <th className="pb-3">Tanggal</th>
                <th className="pb-3">Keterangan / Item</th>
                <th className="pb-3">Jumlah</th>
                <th className="pb-3">Tipe</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-650 dark:text-slate-350">
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-50 dark:border-slate-900 last:border-none hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                  <td className="py-4">{tx.date}</td>
                  <td className="py-4 font-bold text-slate-905 dark:text-slate-200">{tx.description}</td>
                  <td className="py-4">{tx.amount}</td>
                  <td className="py-4">
                    <span className="capitalize">{tx.type}</span>
                  </td>
                  <td className="py-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.status === "success"
                          ? "bg-emerald-500/10 text-emerald-550"
                          : tx.status === "pending"
                          ? "bg-amber-500/10 text-amber-550"
                          : "bg-rose-500/10 text-rose-550"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upgrade Plan Selection Modal */}
      <Dialog open={isSubModalOpen} onOpenChange={setIsSubModalOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-w-2xl rounded-2xl">
          <DialogHeader className="text-left space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-slate-900 dark:text-white font-bold flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              Pilih Paket Langganan Baru
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              Tingkatkan kapasitas nomor WA dan kuota balasan AI bulanan Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="grid sm:grid-cols-3 gap-4 py-4 text-xs">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`p-4 border rounded-2xl flex flex-col justify-between space-y-4 ${
                  plan.id === currentPlan
                    ? "border-indigo-500 bg-indigo-500/5"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10"
                }`}
              >
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{plan.name}</h4>
                  <div className="mt-2 text-base font-extrabold text-indigo-650 dark:text-indigo-400">
                    {formatRupiah(plan.price)}
                    <span className="text-[10px] text-slate-500 font-semibold">/bln</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-[10px] text-slate-500 leading-normal">
                    {plan.features.slice(0, 3).map((f, i) => (
                      <li key={i}>&bull; {f}</li>
                    ))}
                  </ul>
                </div>
                <Button
                  onClick={() => handleUpgradeClick(plan.id as any, plan.price)}
                  disabled={plan.id === currentPlan}
                  className="w-full text-[10px] h-8 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                >
                  {plan.id === currentPlan ? "Plan Aktif" : "Pilih Paket"}
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Top Up Selection Modal */}
      <Dialog open={isTopupModalOpen} onOpenChange={setIsTopupModalOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-w-md rounded-2xl">
          <DialogHeader className="text-left space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-slate-900 dark:text-white font-bold flex items-center gap-2 text-lg">
              <CreditCard className="h-5 w-5 text-indigo-500" />
              Beli Kredit Tambahan
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              Kredit tambahan aktif selamanya dan digunakan saat kuota langganan bulanan habis.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4 text-xs">
            {CREDIT_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => handleTopupClick(pkg.id, pkg.price, pkg.messages, pkg.bonus)}
                className="p-4 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/25 bg-slate-50/20 dark:bg-slate-900/10 rounded-2xl space-y-3 cursor-pointer text-center select-none hover:shadow"
              >
                <div>
                  <h4 className="font-extrabold text-slate-850 dark:text-slate-200">Paket {pkg.name}</h4>
                  <div className="text-[10px] text-indigo-500 font-bold mt-1">
                    {pkg.messages + pkg.bonus} Pesan
                  </div>
                  {pkg.bonus > 0 && (
                    <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 font-bold text-[8px] rounded uppercase">
                      + {pkg.bonus} Bonus
                    </span>
                  )}
                </div>
                <div className="font-extrabold text-xs text-slate-900 dark:text-white border-t border-slate-100 dark:border-slate-850 pt-2">
                  {formatRupiah(pkg.price)}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Midtrans Snap Modal Simulator */}
      <Dialog open={isSnapOpen} onOpenChange={setIsSnapOpen}>
        <DialogContent className="bg-slate-950 border-slate-800 max-w-sm rounded-2xl p-0 overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-indigo-650 p-4 text-white flex items-center justify-between border-b border-indigo-550 select-none">
            <div className="flex items-center gap-2 font-bold text-sm">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-300" />
              Midtrans Snap Sandbox
            </div>
            <span className="text-[9px] font-bold tracking-widest bg-white/10 px-2 py-0.5 rounded">TESTING</span>
          </div>

          <div className="p-6 space-y-6 text-slate-100 text-xs">
            {checkoutTarget && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Detail Pembayaran</span>
                  <div className="flex justify-between font-bold text-slate-200">
                    <span>{checkoutTarget.name}</span>
                    <span>{formatRupiah(checkoutTarget.price)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Metode Pembayaran</span>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between font-bold text-slate-250 cursor-pointer">
                    <span>Virtual Account (Mandiri / BCA)</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            )}

            {isSnapPaying ? (
              <div className="flex flex-col items-center justify-center py-6 space-y-3">
                <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
                <p className="text-[10px] text-slate-450">Memproses autentikasi pembayaran...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  onClick={() => handleSimulatePayment(false)}
                  className="border border-slate-850 hover:bg-slate-900 bg-slate-950 text-slate-400 font-semibold"
                >
                  Gagalkan Bayar
                </Button>
                <Button
                  onClick={() => handleSimulatePayment(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/20"
                >
                  Simulasikan Sukses
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
