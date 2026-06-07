"use client"

import React, { useState, useEffect, useRef } from "react"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Send,
  User,
  Bot,
  Info,
  Calendar,
  MessageSquare,
  Sparkles,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  time: string
  isAi?: boolean
}

interface Conversation {
  id: string
  name: string
  phone: string
  lastMessage: string
  time: string
  unreadCount: number
  avatar: string
  aiEnabled: boolean
  firstChat: string
  totalMessages: number
  tags: string[]
  messages: Message[]
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "mock_1",
    name: "Budi Santoso",
    phone: "+6281234567890",
    lastMessage: "Halo, saya mau pesan kopi susu gula aren yang ukuran literan...",
    time: "Baru saja",
    unreadCount: 2,
    avatar: "BS",
    aiEnabled: true,
    firstChat: "05 Jun 2026",
    totalMessages: 42,
    tags: ["Prioritas", "Langganan"],
    messages: [
      { id: "mock_1_1", role: "user", content: "Halo, saya mau tanya menu kopi literan.", time: "10:30" },
      { id: "mock_1_2", role: "assistant", content: "Halo! Tentu Kak. Kami menyediakan Kopi Susu Aren Gula Jawa (1L) seharga Rp 85.000 dan Cold Brew Black Coffee (1L) seharga Rp 75.000. Mau dikirim ke mana?", time: "10:30", isAi: true },
      { id: "mock_1_3", role: "user", content: "Halo, saya mau pesan kopi susu gula aren yang ukuran literan 2 botol.", time: "14:42" },
    ],
  },
  {
    id: "mock_2",
    name: "Siti Rahma",
    phone: "+6285712345678",
    lastMessage: "Apakah besok pagi tokonya buka jam 7?",
    time: "5 menit lalu",
    unreadCount: 0,
    avatar: "SR",
    aiEnabled: true,
    firstChat: "04 Jun 2026",
    totalMessages: 18,
    tags: ["Tanya Info"],
    messages: [
      { id: "mock_2_1", role: "user", content: "Halo Kak.", time: "14:15" },
      { id: "mock_2_2", role: "assistant", content: "Halo! Selamat datang di Kopi Nusantara. Ada yang bisa kami bantu hari ini?", time: "14:16", isAi: true },
      { id: "mock_2_3", role: "user", content: "Apakah besok pagi tokonya buka jam 7?", time: "14:35" },
      { id: "mock_2_4", role: "assistant", content: "Benar sekali Kak! Outlet kami buka setiap hari mulai pukul 07:00 WIB hingga 22:00 WIB. Silakan mampir ya!", time: "14:35", isAi: true },
    ],
  },
]

export default function InboxPage() {
  const supabase = createClient()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<"all" | "unread" | "manual">("all")
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeConv = conversations.find((c) => c.id === activeId)

  // Fetch all conversations from Supabase
  async function loadConversations(selectFirst: boolean = false) {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
      const isDevMock = isPlaceholder && process.env.NODE_ENV === "development"

      if (!session && !isDevMock) {
        setIsLoading(false)
        return
      }

      const userId = session?.user?.id || "00000000-0000-0000-0000-000000000000"

      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("user_id", userId)
        .order("last_message_at", { ascending: false })

      if (error) throw error

      if (data && data.length > 0) {
        const mapped = data.map((c: any) => {
          // Keep existing messages and aiEnabled state if it's already in state
          const existing = conversations.find(prev => prev.id === c.id)
          return {
            id: c.id,
            name: c.contact_name || c.contact_phone.split("@")[0] || "Pelanggan",
            phone: c.contact_phone || "",
            lastMessage: c.last_message || "",
            time: c.last_message_at ? new Date(c.last_message_at).toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit"
            }) : "",
            unreadCount: c.unread_count || 0,
            avatar: (c.contact_name || "WA").substring(0, 2).toUpperCase(),
            aiEnabled: existing ? existing.aiEnabled : true,
            firstChat: new Date(c.created_at).toLocaleDateString("id-ID"),
            totalMessages: existing ? existing.totalMessages : 0,
            tags: existing ? existing.tags : [],
            messages: existing ? existing.messages : [],
          }
        })

        setConversations(mapped)
        
        if (selectFirst && mapped.length > 0) {
          setActiveId(mapped[0].id)
          loadMessages(mapped[0].id)
        }
      } else {
        // Fallback to dummy data in local mock mode
        if (isDevMock) {
          setConversations(INITIAL_CONVERSATIONS)
          if (selectFirst && INITIAL_CONVERSATIONS.length > 0) {
            setActiveId(INITIAL_CONVERSATIONS[0].id)
          }
        }
      }
    } catch (err) {
      console.warn("DB loadConversations failed, fallback to mock data in local dev:", err)
      const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
      if (isPlaceholder && process.env.NODE_ENV === "development") {
        setConversations(INITIAL_CONVERSATIONS)
        if (selectFirst && INITIAL_CONVERSATIONS.length > 0) {
          setActiveId(INITIAL_CONVERSATIONS[0].id)
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch messages of active conversation
  async function loadMessages(convId: string) {
    if (!convId || convId.startsWith("mock_")) return

    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", convId)
        .order("created_at", { ascending: true })

      if (error) throw error

      if (data) {
        const mappedMsgs = data.map((m: any) => ({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content || "",
          time: new Date(m.created_at).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit"
          }),
          isAi: m.is_ai_reply,
        }))

        setConversations(prev =>
          prev.map(c => c.id === convId ? { ...c, messages: mappedMsgs, totalMessages: mappedMsgs.length } : c)
        )
      }
    } catch (err) {
      console.error("Error loading messages from DB:", err)
    }
  }

  // Subscribe to Realtime DB updates
  useEffect(() => {
    loadConversations(true)

    // Set up Realtime listener
    const messagesChannel = supabase
      .channel("inbox-messages-db")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        (payload: any) => {
          console.log("Realtime message update:", payload)
          // Reload conversation list to update last message
          loadConversations(false)
          // If active conversation is updated, reload messages
          const updatedMsg = payload.new as any
          if (updatedMsg && updatedMsg.conversation_id === activeId) {
            loadMessages(activeId)
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "conversations" },
        () => {
          loadConversations(false)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(messagesChannel)
    }
  }, [activeId])

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [activeConv?.messages, isTyping])

  // Filtered conversations list
  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.phone.includes(searchQuery)
    if (!matchesSearch) return false

    if (filterType === "unread") return c.unreadCount > 0
    if (filterType === "manual") return !c.aiEnabled
    return true
  })

  // Handle active conversation selection
  function handleSelectConversation(id: string) {
    setActiveId(id)
    loadMessages(id)
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    )
    
    // Clear unread count in DB if possible
    if (!id.startsWith("mock_")) {
      supabase.from("conversations").update({ unread_count: 0 }).eq("id", id).then()
    }
  }

  // Toggle AI agent status for active conversation
  function handleToggleAi(checked: boolean) {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, aiEnabled: checked } : c))
    )
    toast.info(checked ? "AI Agent diaktifkan" : "Handover manual: AI Agent dinonaktifkan")
  }

  // Send message manually
  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!inputMessage.trim() || !activeConv) return

    setIsSending(true)
    const textToSend = inputMessage
    setInputMessage("")

    // 1. Dev mock mode fallback for local testing
    if (activeId.startsWith("mock_")) {
      const now = new Date()
      const timeString = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`

      const newMsg: Message = {
        id: Math.random().toString(),
        role: "assistant",
        content: textToSend,
        time: timeString,
        isAi: false,
      }

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? {
                ...c,
                lastMessage: textToSend,
                time: "Baru saja",
                messages: [...c.messages, newMsg],
              }
            : c
        )
      )
      setIsSending(false)

      // Trigger mock customer reply
      if (activeConv.aiEnabled) {
        setIsTyping(true)
        setTimeout(() => {
          setIsTyping(false)
          const aiMsg: Message = {
            id: Math.random().toString(),
            role: "assistant",
            content: `(Otomatis AI) Baik Kak, terima kasih atas pesanan/informasinya. Saya telah mencatat detail ini. Ada yang bisa dibantu lagi?`,
            time: timeString,
            isAi: true,
          }
          setConversations((prev) =>
            prev.map((c) =>
              c.id === activeId
                ? {
                    ...c,
                    lastMessage: aiMsg.content,
                    time: "Baru saja",
                    messages: [...c.messages, aiMsg],
                  }
                : c
            )
          )
        }, 1500)
      }
      return
    }

    // 2. Real API send flow
    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeId,
          to: activeConv.phone,
          text: textToSend,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Gagal mengirim pesan")

      // Reload messages for the active conversation
      loadMessages(activeId)
      loadConversations(false)
    } catch (err: any) {
      toast.error("Gagal Mengirim Pesan", {
        description: err.message,
      })
      setInputMessage(textToSend) // restore text
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col -m-6 bg-white dark:bg-slate-950">
      {/* Inbox Sub-header */}
      <div className="px-6 py-3 border-b border-slate-200/60 dark:border-slate-900 flex justify-between items-center bg-white dark:bg-slate-950 shrink-0">
        <div>
          <h2 className="font-extrabold text-slate-900 dark:text-white text-base">Inbox Chat Realtime</h2>
          <p className="text-[10px] text-slate-400">Kelola dan pantau seluruh chat pelanggan Anda di satu dashboard.</p>
        </div>
        <div className="flex gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse mt-1.5"></span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Live Terhubung</span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex justify-center items-center">
          <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
        </div>
      ) : (
        /* Main Inbox panel grid */
        <div className="flex-1 flex overflow-hidden">
          {/* Panel 1: Conversation List */}
          <div className="w-[300px] border-r border-slate-200/60 dark:border-slate-900 flex flex-col bg-slate-50/50 dark:bg-slate-950 shrink-0">
            <div className="p-3 space-y-3 border-b border-slate-200/60 dark:border-slate-900">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <Input
                  placeholder="Cari kontak/nomor..."
                  className="pl-8 h-9 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white placeholder-slate-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              {/* Filters Row */}
              <div className="flex gap-1">
                {(["all", "unread", "manual"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`flex-1 text-[10px] font-bold py-1 px-1.5 rounded-lg border transition-all ${
                      filterType === type
                        ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
                        : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {type === "all" ? "Semua" : type === "unread" ? "Unread" : "Manual"}
                  </button>
                ))}
              </div>
            </div>

            {/* List items */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-900">
              {filteredConversations.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">Tidak ada chat ditemukan.</div>
              ) : (
                filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv.id)}
                    className={`p-3.5 flex gap-3 cursor-pointer select-none transition-all ${
                      activeId === conv.id
                        ? "bg-indigo-500/5 dark:bg-indigo-500/5 border-l-4 border-indigo-650"
                        : "hover:bg-slate-50 dark:hover:bg-slate-900/40"
                    }`}
                  >
                    <Avatar className="h-10 w-10 shrink-0 border border-slate-200 dark:border-slate-800">
                      <AvatarFallback className="bg-indigo-500/10 text-indigo-550 dark:text-indigo-400 text-xs font-bold">
                        {conv.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-xs text-slate-850 dark:text-slate-200 truncate pr-2">
                          {conv.name}
                        </h4>
                        <span className="text-[9px] text-slate-400 shrink-0">{conv.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{conv.lastMessage}</p>
                      <div className="flex justify-between items-center pt-1">
                        <div className="flex gap-1">
                          {conv.aiEnabled ? (
                            <Badge className="bg-indigo-500/10 text-indigo-550 hover:bg-indigo-500/10 text-[9px] px-1 rounded">
                              AI
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-500/10 text-amber-550 hover:bg-amber-500/10 text-[9px] px-1 rounded">
                              Manual
                            </Badge>
                          )}
                        </div>
                        {conv.unreadCount > 0 && (
                          <span className="h-4 w-4 bg-indigo-600 text-white font-extrabold text-[9px] rounded-full flex items-center justify-center">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Panel 2: Chat Area */}
          <div className="flex-1 flex flex-col bg-white dark:bg-slate-950 overflow-hidden">
            {activeConv ? (
              <>
                {/* Active Contact Header */}
                <div className="px-6 py-3.5 border-b border-slate-200/60 dark:border-slate-900 bg-slate-50/20 dark:bg-slate-950 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-9 w-9 shrink-0 border border-slate-200 dark:border-slate-800">
                      <AvatarFallback className="bg-indigo-500/10 text-indigo-550 dark:text-indigo-400 text-xs font-bold">
                        {activeConv.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="truncate">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {activeConv.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate">{activeConv.phone.startsWith("PENDING_") ? "Menunggu scan..." : activeConv.phone}</p>
                    </div>
                  </div>

                  {/* Handover AI Mode Toggle */}
                  <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-650 dark:text-slate-300">
                      AI Mode
                    </span>
                    <Switch
                      checked={activeConv.aiEnabled}
                      onCheckedChange={handleToggleAi}
                      className="data-[state=checked]:bg-indigo-600"
                    />
                  </div>
                </div>

                {/* Messages stream */}
                <div className="flex-1 p-6 space-y-4 overflow-y-auto bg-slate-950/80 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:16px_16px]">
                  {activeConv.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[75%] ${
                        msg.role === "assistant" ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div
                        className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                          msg.role === "assistant"
                            ? msg.isAi
                              ? "bg-indigo-600 text-white rounded-tr-none border border-indigo-500/20"
                              : "bg-slate-900 text-slate-200 rounded-tr-none border border-slate-800"
                            : "bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/60"
                        }`}
                      >
                        {msg.isAi && (
                          <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider font-extrabold text-indigo-200 mb-1 border-b border-indigo-400/20 pb-0.5 select-none">
                            <Bot className="h-3 w-3" />
                            Sigap AI Reply
                          </div>
                        )}
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-slate-500 mt-1">{msg.time}</span>
                    </div>
                  ))}

                  {/* Simulated typing indicator */}
                  {isTyping && (
                    <div className="flex gap-1.5 items-center mr-auto bg-slate-800 px-3 py-2.5 rounded-2xl rounded-tl-none border border-slate-700/60">
                      <Bot className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                      <span className="text-[10px] text-slate-400 animate-pulse">AI sedang mengetik...</span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Chat box */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t border-slate-200/60 dark:border-slate-900 bg-white dark:bg-slate-950 flex gap-2 items-center shrink-0"
                >
                  <Input
                    placeholder={
                      activeConv.aiEnabled
                        ? "Tulis pesan manual (AI Mode aktif)..."
                        : "Tulis pesan balasan manual..."
                    }
                    className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-xs h-10 placeholder-slate-500 focus-visible:ring-indigo-500"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    disabled={isSending}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-10 w-10 bg-indigo-600 hover:bg-indigo-500 text-white shrink-0 shadow-md"
                    disabled={isSending}
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4.5 w-4.5" />
                    )}
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                <MessageSquare className="h-12 w-12 text-slate-350 mb-3" />
                <h4 className="font-bold text-sm">Pilih Percakapan</h4>
                <p className="text-xs max-w-xs mt-1">Silakan pilih salah satu kontak di menu kiri untuk membaca dan membalas pesan.</p>
              </div>
            )}
          </div>

          {/* Panel 3: Contact Info Pane (Right) */}
          {activeConv && (
            <div className="w-[240px] border-l border-slate-200/60 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950 p-4 space-y-6 hidden lg:block shrink-0 overflow-y-auto">
              {/* Header */}
              <div className="text-center space-y-2 pb-4 border-b border-slate-200/60 dark:border-slate-900">
                <Avatar className="h-14 w-14 border-2 border-indigo-500/20 mx-auto">
                  <AvatarFallback className="bg-indigo-500/10 text-indigo-550 dark:text-indigo-400 text-sm font-bold">
                    {activeConv.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-bold text-xs text-slate-850 dark:text-slate-200">{activeConv.name}</h4>
                  <p className="text-[10px] text-slate-450">{activeConv.phone.startsWith("PENDING_") ? "Menunggu scan..." : activeConv.phone}</p>
                </div>
              </div>

              {/* Metadata info */}
              <div className="space-y-4 text-xs">
                <div className="flex items-center gap-2 text-slate-500 font-semibold">
                  <Info className="h-4 w-4" />
                  <span>Informasi Kontak</span>
                </div>

                <div className="space-y-2.5 text-slate-650 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Pertama Chat:</span>
                    <span className="font-bold text-slate-850 dark:text-slate-200">{activeConv.firstChat}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Pesan:</span>
                    <span className="font-bold text-slate-850 dark:text-slate-200">{activeConv.totalMessages}</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-3 pt-4 border-t border-slate-200/60 dark:border-slate-900">
                <div className="flex items-center gap-2 text-slate-500 font-semibold">
                  <Sparkles className="h-4 w-4" />
                  <span>Label Tag</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeConv.tags.map((tag, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="bg-indigo-500/5 border-indigo-500/10 text-indigo-550 dark:text-indigo-400 text-[10px]"
                    >
                      {tag}
                    </Badge>
                  ))}
                  {activeConv.tags.length === 0 && (
                    <span className="text-[10px] text-slate-400 italic">Belum ada label.</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
