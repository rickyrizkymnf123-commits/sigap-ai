"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import PlanBadge from "@/components/dashboard/PlanBadge"
import CreditBar from "@/components/dashboard/CreditBar"
import NotificationPanel from "@/components/dashboard/NotificationPanel"
import {
  Sparkles,
  LayoutDashboard,
  MessageSquare,
  Bot,
  BookOpen,
  QrCode,
  CreditCard,
  Settings,
  HelpCircle,
  LogOut,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  User,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"

interface Profile {
  full_name: string
  email: string
  role: "user" | "super_admin"
  plan: "free" | "starter" | "pro" | "business"
  credits_balance: number
  avatar_url?: string
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Layout states
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isNotifOpen, setIsNotifOpen] = useState(false)

  // Mock profile data as default/fallback
  const [profile, setProfile] = useState<Profile>({
    full_name: "Pemilik Toko",
    email: "toko@kopi.com",
    role: "user",
    plan: "pro",
    credits_balance: 187,
  })

  // Mock notifications
  const [notifications, setNotifications] = useState([
    {
      id: "1",
      type: "credit_low" as const,
      title: "Kredit Hampir Habis",
      message: "Sisa kredit Anda tinggal 13 pesan lagi. Segera top-up agar balasan AI tidak terhenti.",
      created_at: "2 jam lalu",
      is_read: false,
    },
    {
      id: "2",
      type: "wa_disconnected" as const,
      title: "WhatsApp Terputus",
      message: "Nomor WhatsApp Anda terputus koneksinya. Harap hubungkan kembali di menu WhatsApp.",
      created_at: "1 hari lalu",
      is_read: true,
    },
  ])

  useEffect(() => {
    setMounted(true)

    // Load active session user details
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Fetch actual profile from public.profiles
        const { data: dbProfile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single()

        if (dbProfile) {
          setProfile(dbProfile)
        } else {
          // If profile table doesn't have it yet, map from user meta
          setProfile({
            full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
            email: user.email || "",
            role: "user",
            plan: "free",
            credits_balance: 30,
          })
        }
      }
    }

    loadUser()
  }, [supabase])

  // Get active breadcrumb/title from pathname
  function getBreadcrumb() {
    const parts = pathname.split("/").filter(Boolean)
    if (parts.length <= 1) return "Overview"
    const sub = parts[1]
    const configs: Record<string, string> = {
      inbox: "Inbox Chat",
      agent: "AI Agent",
      knowledge: "Knowledge Base",
      whatsapp: "Nomor WhatsApp",
      billing: "Kredit & Billing",
      settings: "Pengaturan",
    }
    return configs[sub] || sub
  }

  async function handleLogout() {
    try {
      // Clear mock session cookie if present
      document.cookie = "sb-mock-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
      await supabase.auth.signOut()
      toast.success("Berhasil Keluar", {
        description: "Anda telah aman keluar dari sesi dashboard.",
      })
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Gagal Keluar", {
        description: "Terjadi kesalahan koneksi.",
      })
    }
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    toast.success("Semua notifikasi ditandai dibaca")
  }

  const navItems = [
    { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
    { icon: MessageSquare, label: "Inbox Chat", href: "/dashboard/inbox" },
    { icon: Bot, label: "AI Agent", href: "/dashboard/agent" },
    { icon: BookOpen, label: "Knowledge Base", href: "/dashboard/knowledge" },
    { icon: QrCode, label: "Nomor WhatsApp", href: "/dashboard/whatsapp" },
    { icon: CreditCard, label: "Kredit & Billing", href: "/dashboard/billing" },
    { icon: Settings, label: "Pengaturan", href: "/dashboard/settings" },
  ]

  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans selection:bg-indigo-500/10 selection:text-indigo-400">
      {/* Sidebar - Desktop */}
      <aside
        className={`hidden md:flex flex-col justify-between border-r border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 p-4 transition-all duration-300 shrink-0 ${
          isSidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="space-y-6">
          {/* Logo container */}
          <div className="flex items-center justify-between px-2 h-10">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-base text-slate-900 dark:text-white overflow-hidden">
              <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg shrink-0">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              {isSidebarOpen && (
                <span className="transition-opacity duration-300">
                  Sigap<span className="text-indigo-550 dark:text-indigo-400">.ai</span>
                </span>
              )}
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item, idx) => {
              const Icon = item.icon
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  {isSidebarOpen && <span className="transition-opacity duration-300">{item.label}</span>}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900">
          {/* User Credits status info */}
          {isSidebarOpen && (
            <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-900 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Plan</span>
                <PlanBadge plan={profile.plan} />
              </div>
              <CreditBar used={13} total={profile.plan === "free" ? 30 : profile.plan === "starter" ? 200 : profile.plan === "pro" ? 700 : 2000} />
            </div>
          )}

          <div className="space-y-0.5">
            <Link
              href="/dashboard/help"
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <HelpCircle className="h-4.5 w-4.5 shrink-0" />
              {isSidebarOpen && <span>Bantuan</span>}
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/5 transition-all"
            >
              <LogOut className="h-4.5 w-4.5 shrink-0" />
              {isSidebarOpen && <span>Keluar Sesi</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 px-6 flex items-center justify-between z-40">
          {/* Topbar Left (Sidebar Toggle & Breadcrumb) */}
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-600 dark:text-slate-400 hidden md:inline-flex"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-600 dark:text-slate-400 md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile drawer"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            {/* Breadcrumb path */}
            <div className="flex items-center gap-1.5 text-xs text-slate-450 font-semibold select-none">
              <span>Dashboard</span>
              <span>/</span>
              <span className="text-slate-800 dark:text-slate-200">{getBreadcrumb()}</span>
            </div>
          </div>

          {/* Topbar Right Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Switcher */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                className="text-slate-600 dark:text-slate-400 h-9 w-9 rounded-xl"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? <Sun className="h-4.5 w-4.5 text-indigo-400" /> : <Moon className="h-4.5 w-4.5 text-indigo-650" />}
              </Button>
            )}

            {/* Notification Bell */}
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-600 dark:text-slate-400 h-9 w-9 rounded-xl relative"
              onClick={() => setIsNotifOpen(true)}
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-rose-500 text-white font-extrabold text-[9px] rounded-full flex items-center justify-center border border-white dark:border-slate-950">
                  {unreadCount}
                </span>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 hover:opacity-90 transition-opacity focus:outline-none pl-1">
                  <Avatar className="h-8.5 w-8.5 border border-slate-200 dark:border-slate-850">
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback className="bg-indigo-500/15 text-indigo-550 dark:text-indigo-400 text-xs font-bold">
                      {profile.full_name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-w-xs rounded-xl" align="end">
                <DropdownMenuLabel className="font-semibold text-xs text-slate-850 dark:text-slate-200">
                  <div className="truncate">{profile.full_name}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{profile.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                <DropdownMenuItem onClick={() => router.push("/dashboard/settings")} className="text-xs hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer">
                  <User className="mr-2 h-4 w-4 text-slate-400" />
                  Profil Saya
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/dashboard/settings")} className="text-xs hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer">
                  <Settings className="mr-2 h-4 w-4 text-slate-400" />
                  Pengaturan
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                <DropdownMenuItem onClick={handleLogout} className="text-xs text-rose-500 hover:bg-rose-500/5 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Scrollable Content Container */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Navigation overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Drawer backdrop */}
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          {/* Drawer container */}
          <aside className="relative flex flex-col justify-between w-64 bg-white dark:bg-slate-950 border-r border-slate-250 dark:border-slate-900 p-4 z-50">
            <div className="space-y-6">
              <div className="flex items-center justify-between h-10">
                <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 font-bold text-base text-slate-900 dark:text-white">
                  <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  <span>Sigap.ai</span>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item, idx) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
                  return (
                    <Link
                      key={idx}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                        isActive
                          ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900">
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-900 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold">Plan</span>
                  <PlanBadge plan={profile.plan} />
                </div>
                <CreditBar used={13} total={700} />
              </div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  handleLogout()
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/5 transition-all"
              >
                <LogOut className="h-4.5 w-4.5 shrink-0" />
                <span>Keluar</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Notifications Panel Sheet */}
      <NotificationPanel
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={markAllRead}
      />
    </div>
  )
}
