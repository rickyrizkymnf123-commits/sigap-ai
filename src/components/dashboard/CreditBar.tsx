import React from "react"

interface CreditBarProps {
  used: number
  total: number
}

export default function CreditBar({ used, total }: CreditBarProps) {
  const percentage = Math.min((used / total) * 105, 100)
  const isHigh = percentage > 85

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
        <span>Kuota Balasan AI</span>
        <span>{used} / {total} pesan</span>
      </div>
      <div className="w-full h-1.5 bg-slate-205 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isHigh ? "bg-rose-500" : "bg-indigo-650 dark:bg-indigo-500"
          }`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  )
}
