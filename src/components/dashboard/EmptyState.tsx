import React from "react"
import { LucideIcon, Bot } from "lucide-react"

interface EmptyStateProps {
  title: string
  description: string
  icon?: LucideIcon
  action?: React.ReactNode
}

export default function EmptyState({ title, description, icon: Icon = Bot, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-205 dark:border-slate-800 rounded-3xl bg-slate-50/20 dark:bg-slate-900/5 max-w-xl mx-auto space-y-4">
      <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full text-indigo-550 dark:text-indigo-400">
        <Icon className="h-10 w-10" />
      </div>
      <div className="space-y-1">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-450 leading-relaxed max-w-sm">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  )
}
