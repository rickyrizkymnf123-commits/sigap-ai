import React from "react"
import { Badge } from "@/components/ui/badge"

interface PlanBadgeProps {
  plan: "free" | "starter" | "pro" | "business"
}

export default function PlanBadge({ plan }: PlanBadgeProps) {
  const configs = {
    free: { label: "Free Trial", className: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/10 border-slate-500/20" },
    starter: { label: "Starter", className: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/10 border-blue-500/20" },
    pro: { label: "Pro", className: "bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/10 border-indigo-500/20" },
    business: { label: "Business", className: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10 border-emerald-500/20" },
  }

  const config = configs[plan] || configs.free

  return (
    <Badge variant="outline" className={`font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-md ${config.className}`}>
      {config.label}
    </Badge>
  )
}
