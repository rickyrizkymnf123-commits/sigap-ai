import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  desc?: string
  icon: LucideIcon
  trend?: {
    value: string
    type: "up" | "down" | "neutral"
  }
}

export default function StatsCard({ title, value, desc, icon: Icon, trend }: StatsCardProps) {
  return (
    <Card className="bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{title}</p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-none">{value}</h3>
          </div>
          <div className="p-3 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-2xl text-indigo-500">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        {(desc || trend) && (
          <div className="flex items-center gap-1.5 mt-4 text-xs">
            {trend && (
              <span
                className={`flex items-center font-bold ${
                  trend.type === "up"
                    ? "text-emerald-500"
                    : trend.type === "down"
                    ? "text-rose-500"
                    : "text-slate-450"
                }`}
              >
                {trend.type === "up" ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : trend.type === "down" ? (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                ) : null}
                {trend.value}
              </span>
            )}
            {desc && <span className="text-slate-500">{desc}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
