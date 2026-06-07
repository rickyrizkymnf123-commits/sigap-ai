import React from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Bell, CreditCard, ShieldAlert, Sparkles, UserCheck } from "lucide-react"

interface Notification {
  id: string
  type: "credit_low" | "credit_empty" | "sub_expired" | "wa_disconnected" | "ai_error"
  title: string
  message: string
  created_at: string
  is_read: boolean
}

interface NotificationPanelProps {
  isOpen: boolean
  onClose: () => void
  notifications: Notification[]
  onMarkAllRead: () => void
}

const icons = {
  credit_low: { icon: CreditCard, color: "text-amber-500 bg-amber-500/10" },
  credit_empty: { icon: CreditCard, color: "text-rose-500 bg-rose-500/10" },
  sub_expired: { icon: ShieldAlert, color: "text-rose-500 bg-rose-500/10" },
  wa_disconnected: { icon: ShieldAlert, color: "text-rose-550 bg-rose-550/10" },
  ai_error: { icon: ShieldAlert, color: "text-indigo-500 bg-indigo-500/10" },
}

export default function NotificationPanel({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
}: NotificationPanelProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 p-6 flex flex-col justify-between w-full max-w-sm sm:max-w-md">
        <div className="space-y-6">
          <SheetHeader className="flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-4 text-left">
            <SheetTitle className="text-slate-909 dark:text-white font-bold flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-indigo-500" />
              Notifikasi
            </SheetTitle>
            {notifications.some((n) => !n.is_read) && (
              <button
                onClick={onMarkAllRead}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-550 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                Tandai semua dibaca
              </button>
            )}
          </SheetHeader>

          <div className="space-y-4 overflow-y-auto max-h-[75vh] pr-1">
            {notifications.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <div className="h-12 w-12 bg-slate-50 dark:bg-slate-900 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <Bell className="h-5 w-5" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Tidak ada notifikasi baru.</p>
              </div>
            ) : (
              notifications.map((notif) => {
                const config = icons[notif.type] || { icon: Sparkles, color: "text-indigo-500 bg-indigo-500/10" }
                const Icon = config.icon

                return (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-2xl border flex gap-3 relative transition-colors ${
                      !notif.is_read
                        ? "bg-indigo-500/5 dark:bg-indigo-500/5 border-indigo-500/10"
                        : "bg-slate-50/50 dark:bg-slate-900/10 border-slate-100 dark:border-slate-850"
                    }`}
                  >
                    {!notif.is_read && (
                      <span className="absolute top-4 right-4 h-2 w-2 rounded-full bg-indigo-550"></span>
                    )}
                    <div className={`p-2.5 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center ${config.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs text-slate-850 dark:text-slate-200">{notif.title}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{notif.message}</p>
                      <span className="text-[10px] text-slate-400 block pt-1">{notif.created_at}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
