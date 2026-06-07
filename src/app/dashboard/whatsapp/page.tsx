"use client"

import React, { useState, useEffect, useRef } from "react"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  QrCode,
  Smartphone,
  RefreshCw,
  Plus,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"
import ConfirmDialog from "@/components/dashboard/ConfirmDialog"
import { createClient } from "@/lib/supabase/client"

interface WANumber {
  id: string
  displayName: string
  phoneNumber: string
  status: "connected" | "disconnected" | "scanning"
  connectedAt: string
  wahaSessionId: string
}

export default function WhatsAppPage() {
  const supabase = createClient()
  const [numbers, setNumbers] = useState<WANumber[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Plan limitation check (Pro plan has max 3 numbers)
  const [maxAllowedNumbers, setMaxAllowedNumbers] = useState(3)

  // Connect number modal state
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false)
  const [connectStep, setConnectStep] = useState(1)
  const [newDisplayName, setNewDisplayName] = useState("")
  const [isGeneratingQR, setIsGeneratingQR] = useState(false)
  const [reconnectNumberId, setReconnectNumberId] = useState<string | null>(null)
  
  // Polling states
  const [qrCodeBase64, setQrCodeBase64] = useState("")
  const [activeSessionId, setActiveSessionId] = useState("")
  const [qrSecondsLeft, setQrSecondsLeft] = useState(60)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Confirm Actions state
  const [actionConfirm, setActionConfirm] = useState<{
    isOpen: boolean
    type: "disconnect" | "reconnect"
    id: string
  }>({
    isOpen: false,
    type: "disconnect",
    id: "",
  })

  // Load numbers from database
  async function loadNumbers() {
    setIsLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
      const isDevMock = isPlaceholder && process.env.NODE_ENV === "development"

      if (!session && !isDevMock) {
        setIsLoading(false)
        return
      }

      // Fetch active plan limit
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("plan")
          .eq("id", session.user.id)
          .single()
        if (profile) {
          const plan = profile.plan as string
          const limits: Record<string, number> = { free: 1, starter: 1, pro: 3, business: 10 }
          setMaxAllowedNumbers(limits[plan] || 3)
        }
      } else if (isDevMock) {
        setMaxAllowedNumbers(3) // mock plan Pro limit
      }

      // Fetch WhatsApp numbers
      const { data, error } = await supabase
        .from("wa_numbers")
        .select("*")
        .order("created_at", { ascending: true })

      if (error) throw error

      if (data) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          displayName: item.display_name || "Nomor WA",
          phoneNumber: item.phone_number.startsWith("PENDING_") ? "Menunggu pemindaian..." : item.phone_number,
          status: item.status,
          connectedAt: item.connected_at ? new Date(item.connected_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }) : "-",
          wahaSessionId: item.waha_session_id || "",
        }))
        setNumbers(mapped)
      }
    } catch (err) {
      console.warn("DB read failed, applying mock defaults if in local dev:", err)
      const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
      if (isPlaceholder && process.env.NODE_ENV === "development") {
        // Mock fallback list
        setNumbers([
          { id: "mock_wa_1", displayName: "Kopi Nusantara Utama", phoneNumber: "6281234567890", status: "connected", connectedAt: "05 Jun 2026", wahaSessionId: "mock_session_1" },
          { id: "mock_wa_2", displayName: "Admin Cabang Dago", phoneNumber: "6285712345678", status: "disconnected", connectedAt: "-", wahaSessionId: "mock_session_2" },
        ])
      } else {
        toast.error("Gagal Memuat Data", {
          description: "Tidak dapat terhubung ke database.",
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadNumbers()
    return () => {
      stopPolling()
    }
  }, [])

  function stopPolling() {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current)
      countdownIntervalRef.current = null
    }
  }

  // Stepper logic for adding new number
  function handleOpenConnect() {
    if (numbers.filter(n => n.status !== "disconnected").length >= maxAllowedNumbers) {
      toast.error("Batas Paket Terlampaui", {
        description: `Jumlah nomor terhubung sudah mencapai batas maksimal Paket Anda (${maxAllowedNumbers} nomor). Harap upgrade plan Anda.`,
      })
      return
    }
    setReconnectNumberId(null)
    setConnectStep(1)
    setNewDisplayName("")
    setQrCodeBase64("")
    setActiveSessionId("")
    setIsConnectModalOpen(true)
  }

  async function handleStartConnection() {
    if (!newDisplayName.trim()) {
      toast.warning("Mohon isi nama display terlebih dahulu.")
      return
    }

    setIsGeneratingQR(true)
    try {
      const response = await fetch("/api/whatsapp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          displayName: newDisplayName,
          reconnectNumberId: reconnectNumberId
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Gagal membuat sesi baru")
      }

      setActiveSessionId(data.sessionId)
      setConnectStep(2)
      setQrSecondsLeft(60)

      // Start polling for QR and connection status
      startQrPolling(data.sessionId)
    } catch (err: any) {
      toast.error("Gagal Memulai Koneksi", {
        description: err.message || "Gagal berkomunikasi dengan server.",
      })
    } finally {
      setIsGeneratingQR(false)
    }
  }

  function startQrPolling(sessionId: string) {
    stopPolling()

    // Countdown timer interval
    countdownIntervalRef.current = setInterval(() => {
      setQrSecondsLeft((prev) => {
        if (prev <= 1) {
          stopPolling()
          setConnectStep(1) // return to start if expired
          toast.error("Sesi Kedaluwarsa", {
            description: "Waktu scan QR Code telah habis. Silakan coba lagi.",
          })
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Polling API interval
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/whatsapp/qr?sessionId=${sessionId}`)
        const data = await response.json()

        if (response.ok) {
          if (data.status === "connected") {
            stopPolling()
            setConnectStep(3)
            setTimeout(() => {
              setIsConnectModalOpen(false)
              toast.success("Koneksi Berhasil!", {
                description: `Nomor ${newDisplayName} berhasil ditambahkan dan aktif.`,
              })
              loadNumbers()
            }, 1500)
          } else if (data.status === "scanning" && data.qr) {
            setQrCodeBase64(data.qr)
          } else if (data.status === "expired") {
            stopPolling()
            setConnectStep(1)
            toast.error("Sesi Expired", {
              description: "Sesi QR code ditolak atau kedaluwarsa.",
            })
          }
        }
      } catch (err) {
        console.error("Error polling QR status:", err)
      }
    }, 3000)
  }

  function triggerAction(type: "disconnect" | "reconnect", id: string) {
    setActionConfirm({
      isOpen: true,
      type,
      id,
    })
  }

  async function handleConfirmAction() {
    const { type, id } = actionConfirm
    setActionConfirm({ isOpen: false, type: "disconnect", id: "" })

    const target = numbers.find((n) => n.id === id)
    if (!target) return

    if (type === "disconnect") {
      const loadingToast = toast.loading("Memutuskan sambungan...")
      try {
        const response = await fetch("/api/whatsapp/disconnect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: target.wahaSessionId }),
        })
        const data = await response.json()

        if (!response.ok) throw new Error(data.error || "Gagal memutuskan koneksi")

        toast.success("Koneksi WhatsApp diputuskan.")
        loadNumbers()
      } catch (err: any) {
        toast.error("Gagal Memutuskan Sesi", {
          description: err.message,
        })
      } finally {
        toast.dismiss(loadingToast)
      }
    } else if (type === "reconnect") {
      // Reconnect triggers session creation step
      setReconnectNumberId(id)
      setNewDisplayName(target.displayName)
      setConnectStep(1)
      setIsConnectModalOpen(true)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nomor WhatsApp"
        description="Hubungkan dan kelola sinkronisasi nomor WhatsApp bisnis Anda dengan asisten AI."
      >
        <Button onClick={handleOpenConnect} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
          <Plus className="mr-1.5 h-4 w-4" />
          Hubungkan Nomor Baru
        </Button>
      </PageHeader>

      {/* Plan quota information badge banner */}
      <div className="p-4 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl flex items-center justify-between text-xs max-w-4xl">
        <span className="text-slate-500">Batas nomor terhubung untuk plan aktif Anda:</span>
        <span className="font-bold text-slate-850 dark:text-slate-200">
          {numbers.filter(n => n.status === "connected").length} dari {maxAllowedNumbers} Nomor Terpakai
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12 max-w-4xl">
          <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
        </div>
      ) : (
        /* Numbers Grid */
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          {numbers.map((no) => (
            <Card
              key={no.id}
              className="bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/80 shadow-sm relative overflow-hidden"
            >
              <CardContent className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-550 dark:text-indigo-400">
                      <Smartphone className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{no.displayName}</h3>
                      <p className="text-[10px] text-slate-450 mt-0.5">{no.phoneNumber}</p>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <Badge
                    className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded ${
                      no.status === "connected"
                        ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10"
                        : no.status === "scanning"
                        ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/10"
                        : "bg-rose-500/10 text-rose-500 hover:bg-rose-500/10"
                    }`}
                  >
                    {no.status === "connected" ? "Connected" : no.status === "scanning" ? "Scanning" : "Disconnected"}
                  </Badge>
                </div>

                <div className="space-y-2 text-xs text-slate-650 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Terhubung Sejak:</span>
                    <span className="font-bold text-slate-850 dark:text-slate-200">{no.connectedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Session ID:</span>
                    <span className="font-mono text-[10px] text-slate-500">{no.wahaSessionId || "N/A"}</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  {no.status === "connected" ? (
                    <Button
                      variant="outline"
                      onClick={() => triggerAction("disconnect", no.id)}
                      className="flex-1 border-rose-500/20 text-rose-500 hover:bg-rose-500/5 hover:text-rose-600 text-xs font-semibold"
                    >
                      Putuskan Koneksi
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={() => triggerAction("reconnect", no.id)}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs animate-pulse"
                      >
                        Hubungkan Kembali
                      </Button>
                      <Button
                        variant="outline"
                        onClick={async () => {
                          if (confirm("Hapus nomor ini dari daftar?")) {
                            await supabase.from("wa_numbers").delete().eq("id", no.id)
                            toast.success("Nomor berhasil dihapus")
                            loadNumbers()
                          }
                        }}
                        className="border-slate-200 text-rose-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold"
                      >
                        Hapus
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {numbers.length === 0 && (
            <div className="col-span-2 text-center p-8 bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-350 dark:border-slate-800 rounded-2xl">
              <p className="text-sm text-slate-450">Belum ada nomor WhatsApp terhubung. Klik tombol di kanan atas untuk menghubungkan.</p>
            </div>
          )}
        </div>
      )}

      {/* Connect WA stepper modal */}
      <Dialog open={isConnectModalOpen} onOpenChange={(open) => {
        if (!open) stopPolling()
        setIsConnectModalOpen(open)
      }}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-w-sm rounded-2xl">
          <DialogHeader className="text-left space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-slate-900 dark:text-white font-bold flex items-center gap-2 text-lg">
              <QrCode className="h-5 w-5 text-indigo-500" />
              Hubungkan WhatsApp
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              Hubungkan akun WhatsApp Anda untuk memulai auto-reply AI.
            </DialogDescription>
          </DialogHeader>

          {/* Stepper display container */}
          <div className="py-2 text-xs">
            {/* Step 1: Input Display Name */}
            {connectStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-755 dark:text-slate-300">Nama Tampilan Nomor</label>
                  <Input
                    placeholder="Contoh: CS Utama Bandung"
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white h-10"
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                  />
                </div>
                <Button
                  onClick={handleStartConnection}
                  disabled={isGeneratingQR}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold h-10"
                >
                  {isGeneratingQR ? (
                    <>
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      Membuat Sesi...
                    </>
                  ) : (
                    "Lanjutkan & Tampilkan QR"
                  )}
                </Button>
              </div>
            )}

            {/* Step 2: Show QR Code */}
            {connectStep === 2 && (
              <div className="text-center space-y-4 flex flex-col items-center">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                  Buka WhatsApp di HP Anda, buka Menu &gt; Linked Devices, lalu scan QR Code di bawah.
                </p>

                {/* QR code image render container */}
                <div
                  className="h-48 w-48 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl p-3 flex flex-col items-center justify-center relative group"
                >
                  {qrCodeBase64 ? (
                    <img src={qrCodeBase64} alt="WAHA Scan QR Code" className="h-full w-full object-contain rounded-lg" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-[10px] text-slate-400">
                      <Loader2 className="h-5 w-5 text-indigo-500 animate-spin" />
                      <span>Mengambil QR Code...</span>
                    </div>
                  )}
                  {/* Scanning scan line effect */}
                  {qrCodeBase64 && <div className="absolute left-0 right-0 h-0.5 bg-indigo-500/85 top-0 animate-bounce"></div>}
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  QR Kedaluwarsa dalam {qrSecondsLeft} detik.
                </div>
              </div>
            )}

            {/* Step 3: Authenticating status */}
            {connectStep === 3 && (
              <div className="text-center py-6 space-y-4 flex flex-col items-center">
                <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">Menunggu Autentikasi...</h4>
                  <p className="text-[10px] text-slate-500 mt-1">Mengunduh riwayat obrolan dan mempersiapkan sesi WAHA.</p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Global Confirm Actions Dialog */}
      <ConfirmDialog
        isOpen={actionConfirm.isOpen}
        onClose={() => setActionConfirm({ isOpen: false, type: "disconnect", id: "" })}
        onConfirm={handleConfirmAction}
        title={actionConfirm.type === "disconnect" ? "Putuskan WhatsApp?" : "Hubungkan Ulang?"}
        description={
          actionConfirm.type === "disconnect"
            ? "Apakah Anda yakin ingin memutuskan sambungan nomor WhatsApp ini? AI agent Anda tidak akan membalas pesan masuk lagi."
            : "Apakah Anda ingin memicu koneksi ulang untuk sesi WhatsApp ini?"
        }
      />
    </div>
  )
}
