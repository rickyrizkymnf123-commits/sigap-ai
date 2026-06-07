"use client"

import React, { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Bot, Sparkles, MessageCircle, ArrowLeft, Loader2, Send } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  time: string
}

export default function AgentConfigPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const supabase = createClient()
  
  // Tab 1 state
  const [agentName, setAgentName] = useState("CS Kopi Nusantara")
  const [selectedModel, setSelectedModel] = useState("gemini-1.5-flash")
  const [temperature, setTemperature] = useState(0.7)
  const [maxTokens, setMaxTokens] = useState(500)

  // Tab 2 state
  const [systemPrompt, setSystemPrompt] = useState(
    "Anda adalah asisten virtual Kopi Nusantara yang ramah dan membantu. Tugas utama Anda adalah menjawab pertanyaan pelanggan tentang menu, jam operasional, harga, lokasi cabang, dan mencatat pesanan online secara terstruktur."
  )
  const [isSaktiOpen, setIsSaktiOpen] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Tombol Sakti Form State
  const [businessName, setBusinessName] = useState("Kopi Nusantara")
  const [businessType, setBusinessType] = useState("Café & Coffee Shop")
  const [products, setProducts] = useState("Kopi susu aren literan, cold brew, dan pastry.")
  const [tone, setTone] = useState("ramah")
  const [restrictions, setRestrictions] = useState("Jangan memberikan diskon manual di luar promo aplikasi.")

  // Tab 3 state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "1", role: "assistant", content: "Halo! Saya adalah AI Agent Kopi Nusantara. Silakan tanyakan apa saja tentang produk kami untuk menguji prompt Anda.", time: "10:00" },
  ])
  const [inputMsg, setInputMsg] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const isMockAgent = params.id === "agent_1" || params.id === "agent_2"

  // Load configuration from Supabase if real agent
  useEffect(() => {
    if (isMockAgent) return

    async function loadAgent() {
      try {
        const { data, error } = await supabase
          .from("ai_agents")
          .select("*")
          .eq("id", params.id)
          .maybeSingle()

        if (error) throw error

        if (data) {
          setAgentName(data.name || "")
          setSelectedModel(data.ai_model || "gemini-1.5-flash")
          setTemperature(data.temperature ?? 0.7)
          setMaxTokens(data.max_tokens ?? 500)
          setSystemPrompt(data.system_prompt || "")
          setBusinessName(data.name || "")
        }
      } catch (err) {
        console.error("Gagal memuat AI Agent dari Supabase:", err)
        toast.error("Gagal memuat data AI Agent. Menggunakan data default.")
      }
    }
    loadAgent()
  }, [params.id, isMockAgent, supabase])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatMessages, isTyping])

  // Tombol Sakti generator real integration
  async function handleGeneratePrompt() {
    if (!businessName || !businessType || !products) {
      toast.warning("Mohon isi formulir bisnis terlebih dahulu.")
      return
    }

    setIsGenerating(true)
    try {
      const res = await fetch("/api/ai/generate-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: businessName,
          type: businessType,
          details: products,
          tone,
          target: restrictions
        })
      })

      if (!res.ok) {
        throw new Error("Gagal generate prompt dari server.")
      }

      const data = await res.json()
      if (data.success && data.prompt) {
        setSystemPrompt(data.prompt)
        toast.success("System Prompt berhasil dibuat dengan Tombol Sakti!")
      } else {
        throw new Error(data.error || "Gagal generate prompt.")
      }
    } catch (err: any) {
      console.warn("Generate prompt fetch error, falling back to mock generate:", err)
      const generated = `PERSONA: Anda adalah asisten AI Customer Service dari ${businessName}, sebuah bisnis di bidang ${businessType}. Anda memiliki kepribadian yang ${tone}, membantu, dan berorientasi pada peningkatan penjualan.

PRODUK & LAYANAN:
- ${products}

ATURAN KOMUNIKASI:
- Jawab pertanyaan secara ringkas dan informatif.
- Dorong pelanggan untuk melakukan closing/pembelian.
- BATASAN: ${restrictions || "Tidak ada batasan khusus."}
- Jika ditanya hal di luar produk atau tidak tahu jawabannya, arahkan customer untuk menghubungi admin manusia secara langsung.`
      
      setSystemPrompt(generated)
      toast.success("System Prompt simulasi berhasil dibuat!")
    } finally {
      setIsGenerating(false)
      setIsSaktiOpen(false)
    }
  }

  // Simulation Chat real API integration
  async function handleSendSimMsg(e: React.FormEvent) {
    e.preventDefault()
    if (!inputMsg.trim()) return

    const now = new Date()
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`

    const newMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      content: inputMsg,
      time: timeStr,
    }

    const updatedMessages = [...chatMessages, newMsg]
    setChatMessages(updatedMessages)
    setInputMsg("")
    setIsTyping(true)

    try {
      const res = await fetch("/api/ai/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          systemPrompt,
          model: selectedModel,
          agentId: isMockAgent ? undefined : params.id
        })
      })

      if (!res.ok) {
        throw new Error("Gagal simulasi balasan AI.")
      }

      const data = await res.json()
      if (data.success && data.reply) {
        const aiReply: ChatMessage = {
          id: Math.random().toString(),
          role: "assistant",
          content: data.reply,
          time: timeStr,
        }
        setChatMessages((prev) => [...prev, aiReply])
      } else {
        throw new Error(data.error || "Simulasi gagal.")
      }
    } catch (err: any) {
      console.warn("Simulation api error, falling back to mock reply:", err)
      
      const aiReply: ChatMessage = {
        id: Math.random().toString(),
        role: "assistant",
        content: `[Simulasi Offline] Terima kasih pertanyaannya. Berdasarkan informasi "${businessName}", kami menyediakan ${products}. Ada yang bisa kami bantu?`,
        time: timeStr,
      }
      setChatMessages((prev) => [...prev, aiReply])
    } finally {
      setIsTyping(false)
    }
  }

  function handleResetChat() {
    setChatMessages([
      { id: "1", role: "assistant", content: "Sesi percakapan simulasi telah di-reset. Silakan uji kembali AI Agent Anda.", time: "10:00" },
    ])
    toast.success("Simulasi di-reset.")
  }

  async function handleSaveConfig() {
    if (isMockAgent) {
      toast.success("Pengaturan AI Agent simulasi berhasil disimpan!")
      return
    }

    setIsSaving(true)
    try {
      const { error } = await supabase
        .from("ai_agents")
        .update({
          name: agentName,
          ai_model: selectedModel,
          temperature,
          max_tokens: maxTokens,
          system_prompt: systemPrompt,
          updated_at: new Date().toISOString()
        })
        .eq("id", params.id)

      if (error) throw error
      toast.success("Pengaturan AI Agent berhasil disimpan!")
    } catch (err: any) {
      console.error("Gagal menyimpan AI Agent:", err)
      toast.error("Gagal menyimpan konfigurasi: " + (err.message || err))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/agent")} className="text-slate-500 rounded-xl">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <PageHeader
          title={`Konfigurasi Agent — ${agentName}`}
          description="Atur preferensi model, system prompt, dan lakukan uji coba simulasi chat."
        />
      </div>

      <Tabs defaultValue="basic" className="space-y-6 max-w-4xl">
        <TabsList className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-2xl grid grid-cols-3 max-w-md">
          <TabsTrigger value="basic" className="rounded-xl font-bold text-xs">Pengaturan Dasar</TabsTrigger>
          <TabsTrigger value="prompt" className="rounded-xl font-bold text-xs">System Prompt</TabsTrigger>
          <TabsTrigger value="simulation" className="rounded-xl font-bold text-xs">Simulasi Chat</TabsTrigger>
        </TabsList>

        {/* Tab 1: Basic Config */}
        <TabsContent value="basic" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Model & Karakter AI
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Nama Agent</label>
                <Input
                  className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white text-xs h-10"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Model AI</label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-xs h-10 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-800 text-white text-xs">
                    <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash (Default)</SelectItem>
                    <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro</SelectItem>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                    <SelectItem value="claude-3-haiku">Claude 3 Haiku</SelectItem>
                    <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Slider mockups */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Temperature: {temperature}</span>
                  <span className="text-slate-400 font-semibold">(Kreativitas AI)</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-550"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Max Tokens: {maxTokens}</span>
                  <span className="text-slate-400 font-semibold">(Panjang balasan maks)</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="50"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-550"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button onClick={handleSaveConfig} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                Simpan Konfigurasi
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: System Prompt */}
        <TabsContent value="prompt" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-2">
              <h3 className="font-bold text-sm text-slate-909 dark:text-white uppercase tracking-wider text-slate-450">
                System Prompt Persona
              </h3>
              <Button
                size="sm"
                onClick={() => setIsSaktiOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                ✨ Tombol Sakti
              </Button>
            </div>

            <textarea
              className="w-full min-h-[250px] p-4 bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-550 leading-relaxed"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
            />

            <div className="pt-2">
              <Button onClick={handleSaveConfig} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                Simpan System Prompt
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Simulation Chat */}
        <TabsContent value="simulation" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm flex flex-col h-[500px]">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3 shrink-0">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Simulasi Testing Agent</h3>
                <p className="text-[10px] text-slate-500">Mode simulasi lokal — tidak mengurangi saldo kredit anda.</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleResetChat} className="border-slate-200 text-slate-805 hover:bg-slate-50 text-xs">
                Reset Chat
              </Button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 my-4 space-y-4 bg-slate-950 rounded-2xl border border-slate-850">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[80%] ${
                    msg.role === "assistant" ? "mr-auto items-start" : "ml-auto items-end"
                  }`}
                >
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.role === "assistant"
                        ? "bg-slate-900 text-slate-200 rounded-tl-none border border-slate-800"
                        : "bg-indigo-600 text-white rounded-tr-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1">{msg.time}</span>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-1.5 items-center mr-auto bg-slate-900 px-3 py-2 rounded-2xl rounded-tl-none border border-slate-800">
                  <Loader2 className="h-3 w-3 text-indigo-400 animate-spin" />
                  <span className="text-[10px] text-slate-400">AI sedang mengetik...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input form */}
            <form onSubmit={handleSendSimMsg} className="flex gap-2 items-center shrink-0">
              <Input
                placeholder="Tulis pesan pengujian untuk AI agent..."
                className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white text-xs h-10 placeholder-slate-500 focus-visible:ring-indigo-500"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
              />
              <Button type="submit" size="icon" className="h-10 w-10 bg-indigo-650 hover:bg-indigo-500 text-white shrink-0">
                <Send className="h-4.5 w-4.5" />
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>

      {/* Tombol Sakti Modal Generator */}
      <Dialog open={isSaktiOpen} onOpenChange={setIsSaktiOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-w-md rounded-2xl">
          <DialogHeader className="text-left space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-slate-900 dark:text-white font-bold flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              Tombol Sakti Master Prompt
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              Buat system prompt AI terlatih secara otomatis dengan melengkapi rincian profil bisnis Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3 text-xs max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Nama Bisnis</label>
              <Input
                placeholder="Contoh: Kopi Nusantara"
                className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-855 text-white h-9"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Jenis Usaha</label>
              <Input
                placeholder="Contoh: Kuliner / Fashion / Jasa"
                className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-855 text-white h-9"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Produk/Layanan Utama</label>
              <textarea
                placeholder="Jelaskan menu, varian barang, atau jasa unggulan..."
                className="w-full min-h-[70px] p-2 bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-855 text-slate-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={products}
                onChange={(e) => setProducts(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Tone Bicara AI</label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-855 h-9 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white text-xs">
                  <SelectItem value="formal">Formal & Profesional</SelectItem>
                  <SelectItem value="santai">Santai & Akrab (Gaya Gaul)</SelectItem>
                  <SelectItem value="ramah">Ramah & Sopan (Default)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Hal yang Tidak Boleh Dibahas AI</label>
              <Input
                placeholder="Contoh: Jangan bahas isu politik / bahan baku rahasia"
                className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-855 text-white h-9"
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => setIsSaktiOpen(false)} disabled={isGenerating} className="text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850">
              Batal
            </Button>
            <Button
              onClick={handleGeneratePrompt}
              disabled={isGenerating}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4.5 w-4.5 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Prompt Persona"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
