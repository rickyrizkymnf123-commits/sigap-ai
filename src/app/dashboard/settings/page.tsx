"use client"

import React, { useState } from "react"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  User,
  Lock,
  Bell,
  Key,
  Shield,
  QrCode,
  CheckCircle,
  AlertTriangle,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

export default function SettingsPage() {
  // Tab 1: Profile state
  const [fullName, setFullName] = useState("Pemilik Toko Kopi")
  const [email] = useState("toko@kopinusantara.id")
  const [phoneNumber, setPhoneNumber] = useState("081234567890")

  // Tab 2: Security & 2FA state
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [is2faEnabled, setIs2faEnabled] = useState(false)
  const [show2faSetup, setShow2faSetup] = useState(false)
  const [totpCode, setTotpCode] = useState("")

  // Tab 3: Notifications state
  const [notifCreditLow, setNotifCreditLow] = useState(true)
  const [notifWaDisconnect, setNotifWaDisconnect] = useState(true)
  const [notifSubExpired, setNotifSubExpired] = useState(true)
  const [notifInApp, setNotifInApp] = useState(true)

  // Tab 4: API Keys state
  const [openaiKey, setOpenaiKey] = useState("")
  const [anthropicKey, setAnthropicKey] = useState("")
  const [geminiKey, setGeminiKey] = useState("")

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    toast.success("Profil Anda berhasil diperbarui!")
  }

  function handleSavePassword(e: React.FormEvent) {
    e.preventDefault()
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.warning("Mohon isi semua field sandi.")
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error("Password baru dan konfirmasi password tidak cocok.")
      return
    }
    toast.success("Kata sandi Anda berhasil diubah!")
    setOldPassword("")
    setNewPassword("")
    setConfirmPassword("")
  }

  // 2FA mock setup flow
  function handleToggle2fa(checked: boolean) {
    if (checked) {
      setShow2faSetup(true)
    } else {
      setIs2faEnabled(false)
      toast.info("2FA telah dinonaktifkan.")
    }
  }

  function handleVerify2fa() {
    if (totpCode.length !== 6) {
      toast.warning("Kode verifikasi harus 6 digit.")
      return
    }
    setIs2faEnabled(true)
    setShow2faSetup(false)
    setTotpCode("")
    toast.success("Two-Factor Authentication (2FA) berhasil diaktifkan!")
  }

  function handleSaveApiKeys(e: React.FormEvent) {
    e.preventDefault()
    toast.success("API Keys berhasil disimpan terenkripsi AES-256!")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan"
        description="Sesuaikan info profil, tingkatkan keamanan akun, atur notifikasi, dan sambungkan API key kustom Anda."
      />

      <Tabs defaultValue="profile" className="space-y-6 max-w-4xl">
        <TabsList className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-2xl grid grid-cols-4 max-w-xl">
          <TabsTrigger value="profile" className="rounded-xl font-bold text-xs">
            <User className="mr-1.5 h-3.5 w-3.5" />
            Profil
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-xl font-bold text-xs">
            <Lock className="mr-1.5 h-3.5 w-3.5" />
            Keamanan
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-xl font-bold text-xs">
            <Bell className="mr-1.5 h-3.5 w-3.5" />
            Notifikasi
          </TabsTrigger>
          <TabsTrigger value="apikeys" className="rounded-xl font-bold text-xs">
            <Key className="mr-1.5 h-3.5 w-3.5" />
            API Keys
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Profile */}
        <TabsContent value="profile" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Informasi Pengguna
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Avatar Upload */}
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border-2 border-indigo-500/20">
                  <AvatarFallback className="bg-indigo-500/10 text-indigo-550 dark:text-indigo-400 text-lg font-bold">
                    PT
                  </AvatarFallback>
                </Avatar>
                <Button type="button" variant="outline" className="border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-xs font-semibold h-9">
                  <Upload className="mr-1.5 h-4 w-4" />
                  Unggah Foto
                </Button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2 text-xs">
                  <label className="font-bold text-slate-705 dark:text-slate-300">Nama Lengkap</label>
                  <Input
                    className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-2 text-xs">
                  <label className="font-bold text-slate-705 dark:text-slate-300">Alamat Email</label>
                  <Input
                    className="bg-slate-100 dark:bg-slate-900 border-slate-205 dark:border-slate-800 text-slate-450 h-10"
                    value={email}
                    disabled
                  />
                </div>
                <div className="space-y-2 text-xs">
                  <label className="font-bold text-slate-705 dark:text-slate-300">Nomor Telepon</label>
                  <Input
                    className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                Simpan Perubahan
              </Button>
            </form>
          </div>
        </TabsContent>

        {/* Tab 2: Security */}
        <TabsContent value="security" className="space-y-6">
          {/* Password update */}
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Ubah Kata Sandi
            </h3>

            <form onSubmit={handleSavePassword} className="space-y-4 max-w-md">
              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">Kata Sandi Lama</label>
                <Input
                  type="password"
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">Kata Sandi Baru</label>
                <Input
                  type="password"
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">Konfirmasi Kata Sandi Baru</label>
                <Input
                  type="password"
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                Simpan Kata Sandi
              </Button>
            </form>
          </div>

          {/* 2FA Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-850 pb-3">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450">
                  Two-Factor Authentication (2FA)
                </h3>
                <p className="text-[10px] text-slate-500 leading-normal">Tingkatkan keamanan akun Anda dengan menambahkan verifikasi tambahan.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-450 uppercase">{is2faEnabled ? "Aktif" : "Mati"}</span>
                <Switch
                  checked={is2faEnabled || show2faSetup}
                  onCheckedChange={handleToggle2fa}
                  className="data-[state=checked]:bg-indigo-600"
                />
              </div>
            </div>

            {/* 2FA Setup Form (hidden by default) */}
            {show2faSetup && (
              <div className="p-4 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-850 rounded-2xl flex flex-col md:flex-row items-center gap-6 text-xs max-w-2xl">
                <div className="p-3 bg-white dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-xl relative shrink-0">
                  {/* Mock Google Authenticator QR Code */}
                  <QrCode className="h-28 w-28 text-slate-800 dark:text-slate-250" />
                  <div className="absolute inset-0 bg-indigo-500/5 rounded-xl"></div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Shield className="h-4.5 w-4.5 text-indigo-550" />
                      Konfigurasi Authenticator
                    </h4>
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      Pindai QR Code di samping menggunakan aplikasi authenticator Anda (seperti Google Authenticator) lalu masukkan 6 digit kode yang muncul.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      placeholder="Contoh: 123456"
                      className="bg-white dark:bg-slate-900 border-slate-205 dark:border-slate-800 text-white h-9 text-xs"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                    />
                    <Button onClick={handleVerify2fa} className="bg-indigo-650 hover:bg-indigo-500 text-white font-semibold text-xs px-5 h-9 shrink-0">
                      Verifikasi
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {is2faEnabled && (
              <div className="flex items-center gap-2 text-xs text-emerald-500 font-bold bg-emerald-500/5 p-3.5 rounded-xl border border-emerald-500/10 max-w-sm">
                <CheckCircle className="h-4.5 w-4.5 shrink-0" />
                Akun Anda terlindungi dengan Two-Factor Authentication.
              </div>
            )}
          </div>
        </TabsContent>

        {/* Tab 3: Notifications */}
        <TabsContent value="notifications" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Pengaturan Notifikasi Email
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center py-1.5 text-xs border-b border-slate-50 dark:border-slate-900 last:border-none">
                <div>
                  <h4 className="font-bold text-slate-850 dark:text-slate-200">Alert Kredit Hampir Habis</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Kirim email ketika saldo kredit tersisa kurang dari 20 pesan.</p>
                </div>
                <Switch checked={notifCreditLow} onCheckedChange={setNotifCreditLow} className="data-[state=checked]:bg-indigo-600" />
              </div>

              <div className="flex justify-between items-center py-1.5 text-xs border-b border-slate-50 dark:border-slate-900 last:border-none">
                <div>
                  <h4 className="font-bold text-slate-850 dark:text-slate-200">Alert WhatsApp Terputus</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Kirim email seketika jika koneksi nomor WhatsApp terputus.</p>
                </div>
                <Switch checked={notifWaDisconnect} onCheckedChange={setNotifWaDisconnect} className="data-[state=checked]:bg-indigo-600" />
              </div>

              <div className="flex justify-between items-center py-1.5 text-xs border-b border-slate-50 dark:border-slate-900 last:border-none">
                <div>
                  <h4 className="font-bold text-slate-850 dark:text-slate-200">Alert Paket Expired</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Kirim notifikasi email 3 hari sebelum paket langganan Anda kedaluwarsa.</p>
                </div>
                <Switch checked={notifSubExpired} onCheckedChange={setNotifSubExpired} className="data-[state=checked]:bg-indigo-600" />
              </div>

              <div className="flex justify-between items-center py-1.5 text-xs border-b border-slate-50 dark:border-slate-900 last:border-none">
                <div>
                  <h4 className="font-bold text-slate-850 dark:text-slate-200">Notifikasi In-App</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Tampilkan notifikasi bell di pojok kanan atas layar dashboard.</p>
                </div>
                <Switch checked={notifInApp} onCheckedChange={setNotifInApp} className="data-[state=checked]:bg-indigo-600" />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tab 4: API Keys */}
        <TabsContent value="apikeys" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="space-y-1.5 border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450">
                Custom Model API Keys (Opsional)
              </h3>
              <p className="text-[10.5px] text-slate-500 leading-normal">
                Biarkan kolom ini kosong jika Anda ingin menggunakan model AI bawaan dari platform Sigap.ai. Isi jika ingin menggunakan limit token API key kustom Anda sendiri.
              </p>
            </div>

            <form onSubmit={handleSaveApiKeys} className="space-y-4 max-w-md">
              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">OpenAI API Key</label>
                <Input
                  type="password"
                  placeholder="sk-proj-..."
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10 placeholder-slate-600"
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">Anthropic API Key (Claude)</label>
                <Input
                  type="password"
                  placeholder="sk-ant-..."
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10 placeholder-slate-600"
                  value={anthropicKey}
                  onChange={(e) => setAnthropicKey(e.target.value)}
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">Gemini API Key (Google AI Studio)</label>
                <Input
                  type="password"
                  placeholder="AIzaSy..."
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white h-10 placeholder-slate-600"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                />
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-850 rounded-xl flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
                <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                <span>Seluruh API Key disimpan terenkripsi menggunakan algoritma standar militer **AES-256-GCM** sebelum disimpan di database kami.</span>
              </div>

              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                Simpan API Keys
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
