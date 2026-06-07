"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Bot, MessageSquare, QrCode, Sparkles, Sliders } from "lucide-react"
import { toast } from "sonner"

interface Agent {
  id: string
  name: string
  phoneNumber: string
  model: string
  isActive: boolean
}

const INITIAL_AGENTS: Agent[] = [
  {
    id: "agent_1",
    name: "CS Kopi Nusantara",
    phoneNumber: "+6281234567890",
    model: "Gemini 1.5 Flash",
    isActive: true,
  },
  {
    id: "agent_2",
    name: "CS Hijab Mandiri",
    phoneNumber: "+6285712345678",
    model: "GPT-4o Mini",
    isActive: false,
  },
]

export default function AgentPage() {
  const router = useRouter()
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS)

  function handleToggleAgent(id: string, checked: boolean) {
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isActive: checked } : a))
    )
    toast.success(
      checked ? "Agent AI diaktifkan untuk nomor ini" : "Agent AI dinonaktifkan"
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Agents"
        description="Kelola dan konfigurasi kepribadian asisten AI untuk setiap nomor WhatsApp Anda."
      />

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        {agents.map((agent) => (
          <Card
            key={agent.id}
            className="bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/80 shadow-sm relative overflow-hidden"
          >
            {/* Status bar indication */}
            <div
              className={`h-1.5 w-full ${
                agent.isActive ? "bg-emerald-500" : "bg-slate-350 dark:bg-slate-800"
              }`}
            ></div>

            <CardContent className="p-6 space-y-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-550 dark:text-indigo-400">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {agent.name}
                    </h3>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <QrCode className="h-3 w-3 text-slate-400" />
                      {agent.phoneNumber}
                    </p>
                  </div>
                </div>

                {/* Status Switcher */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-450 uppercase">
                    {agent.isActive ? "Aktif" : "Mati"}
                  </span>
                  <Switch
                    checked={agent.isActive}
                    onCheckedChange={(checked) => handleToggleAgent(agent.id, checked)}
                    className="data-[state=checked]:bg-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-850">
                <div>
                  <span className="text-slate-450 block text-[9px] uppercase tracking-wider font-semibold">Model AI</span>
                  <span className="font-bold text-slate-850 dark:text-slate-200">{agent.model}</span>
                </div>
                <div>
                  <span className="text-slate-450 block text-[9px] uppercase tracking-wider font-semibold">Konteks Latihan</span>
                  <span className="font-bold text-slate-850 dark:text-slate-200">12 FAQ + 2 File</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => router.push(`/dashboard/agent/${agent.id}`)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2.5"
                >
                  <Sliders className="mr-2 h-4 w-4" />
                  Konfigurasi Agent
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/dashboard/inbox")}
                  className="border-slate-250 hover:border-slate-350 dark:border-slate-800 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 text-xs"
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
