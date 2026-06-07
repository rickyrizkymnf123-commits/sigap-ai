"use client"

import React, { useState, useEffect } from "react"
import PageHeader from "@/components/dashboard/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  FileText,
  HelpCircle,
  UploadCloud,
  Globe,
  Plus,
  Trash2,
  Edit2,
  Loader2,
  File,
  CheckCircle,
} from "lucide-react"
import { toast } from "sonner"
import ConfirmDialog from "@/components/dashboard/ConfirmDialog"
import { createClient } from "@/lib/supabase/client"

interface FAQItem {
  id: string
  question: string
  answer: string
}

interface UploadedFile {
  id: string
  name: string
  size: string
  date: string
  status: "processed" | "processing" | "failed"
}

interface ScrapedUrl {
  id: string
  url: string
  date: string
  status: "processed" | "processing" | "failed"
}

export default function KnowledgePage() {
  const supabase = createClient()

  // Agent selector states
  const [agents, setAgents] = useState<any[]>([])
  const [selectedAgentId, setSelectedAgentId] = useState<string>("")
  const [loadingAgents, setLoadingAgents] = useState(true)

  // Tab 1: Manual text state
  const [manualText, setManualText] = useState(
    "Kopi Nusantara menyajikan racikan biji kopi arabika & robusta pilihan dari berbagai penjuru tanah air. Menu andalan kami adalah Kopi Susu Aren Gula Jawa (Literan) Rp 85rb, Cold Brew Black Coffee Rp 75rb. Jam operasional 07:00 - 22:00. Alamat outlet utama: Jl. Merdeka No. 45, Bandung. Promo saat ini: Diskon 15% khusus pemesanan hari Jumat."
  )

  // Tab 2: FAQ state
  const [faqs, setFaqs] = useState<FAQItem[]>([])
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null)
  const [faqQuestion, setFaqQuestion] = useState("")
  const [faqAnswer, setFaqAnswer] = useState("")

  // Tab 3: Uploaded files state
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)

  // Tab 4: Scraped URL state
  const [scrapedUrls, setScrapedUrls] = useState<ScrapedUrl[]>([])
  const [urlInput, setUrlInput] = useState("")
  const [isScraping, setIsScraping] = useState(false)

  // Global Delete dialog state
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean
    type: "faq" | "file" | "url"
    id: string
  }>({
    isOpen: false,
    type: "faq",
    id: "",
  })

  const isMockAgent = selectedAgentId === "agent_1" || !selectedAgentId

  // Load agents on mount
  useEffect(() => {
    async function loadAgents() {
      try {
        setLoadingAgents(true)
        const { data, error } = await supabase
          .from("ai_agents")
          .select("id, name")
          .order("created_at", { ascending: true })

        if (error) throw error

        if (data && data.length > 0) {
          setAgents(data)
          setSelectedAgentId(data[0].id)
        } else {
          setAgents([{ id: "agent_1", name: "CS Kopi Nusantara (Mock)" }])
          setSelectedAgentId("agent_1")
        }
      } catch (err) {
        console.warn("Real agent loading failed, falling back to mock agent:")
        setAgents([{ id: "agent_1", name: "CS Kopi Nusantara (Mock)" }])
        setSelectedAgentId("agent_1")
      } finally {
        setLoadingAgents(false)
      }
    }
    loadAgents()
  }, [supabase])

  // Load knowledge items for the selected agent
  useEffect(() => {
    if (isMockAgent) return

    async function loadKnowledge() {
      try {
        const { data, error } = await supabase
          .from("knowledge_base")
          .select("*")
          .eq("agent_id", selectedAgentId)

        if (error) throw error

        if (data) {
          const textItem = data.find((i: any) => i.type === "text")
          setManualText(textItem ? textItem.content || "" : "")

          const faqItems = data
            .filter((i: any) => i.type === "faq")
            .map((i: any) => ({
              id: i.id,
              question: i.title || "",
              answer: i.content || "",
            }))
          setFaqs(faqItems)

          const fileItems = data
            .filter((i: any) => i.type === "file")
            .map((i: any) => ({
              id: i.id,
              name: i.title || "File Latihan",
              size: "Sudah diproses",
              date: new Date(i.created_at).toLocaleDateString("id-ID"),
              status: "processed" as const,
            }))
          setFiles(fileItems)

          const urlItems = data
            .filter((i: any) => i.type === "url")
            .map((i: any) => ({
              id: i.id,
              url: i.source_url || "",
              date: new Date(i.created_at).toLocaleDateString("id-ID"),
              status: "processed" as const,
            }))
          setScrapedUrls(urlItems)
        }
      } catch (err) {
        console.error("Gagal memuat basis pengetahuan dari Supabase:", err)
      }
    }
    loadKnowledge()
  }, [selectedAgentId, isMockAgent, supabase])

  async function handleSaveManual() {
    if (isMockAgent) {
      toast.success("Informasi Teks Manual berhasil disimpan (Simulasi)!")
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("User session not found")

      const { data: existing } = await supabase
        .from("knowledge_base")
        .select("id")
        .eq("agent_id", selectedAgentId)
        .eq("type", "text")
        .maybeSingle()

      if (existing) {
        const { error } = await supabase
          .from("knowledge_base")
          .update({ content: manualText })
          .eq("id", existing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("knowledge_base").insert({
          agent_id: selectedAgentId,
          user_id: user.id,
          type: "text",
          title: "Informasi Umum Bisnis",
          content: manualText,
          is_active: true,
        })
        if (error) throw error
      }
      toast.success("Informasi Teks Manual berhasil disimpan & diperbarui!")
    } catch (err: any) {
      console.error("Gagal menyimpan teks manual:", err)
      toast.error("Gagal menyimpan informasi.")
    }
  }

  function handleOpenAddFaq() {
    setEditingFaq(null)
    setFaqQuestion("")
    setFaqAnswer("")
    setIsFaqModalOpen(true)
  }

  function handleOpenEditFaq(faq: FAQItem) {
    setEditingFaq(faq)
    setFaqQuestion(faq.question)
    setFaqAnswer(faq.answer)
    setIsFaqModalOpen(true)
  }

  async function handleSaveFaq() {
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      toast.warning("Mohon lengkapi pertanyaan dan jawaban.")
      return
    }

    if (isMockAgent) {
      if (editingFaq) {
        setFaqs((prev) =>
          prev.map((f) => (f.id === editingFaq.id ? { ...f, question: faqQuestion, answer: faqAnswer } : f))
        )
        toast.success("FAQ berhasil diperbarui (Simulasi).")
      } else {
        const newFaq: FAQItem = {
          id: Math.random().toString(),
          question: faqQuestion,
          answer: faqAnswer,
        }
        setFaqs((prev) => [...prev, newFaq])
        toast.success("FAQ baru berhasil ditambahkan (Simulasi).")
      }
      setIsFaqModalOpen(false)
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("User session not found")

      if (editingFaq) {
        const { error } = await supabase
          .from("knowledge_base")
          .update({
            title: faqQuestion,
            content: faqAnswer,
          })
          .eq("id", editingFaq.id)
        if (error) throw error
        setFaqs((prev) =>
          prev.map((f) => (f.id === editingFaq.id ? { ...f, question: faqQuestion, answer: faqAnswer } : f))
        )
        toast.success("FAQ berhasil diperbarui.")
      } else {
        const { data, error } = await supabase
          .from("knowledge_base")
          .insert({
            agent_id: selectedAgentId,
            user_id: user.id,
            type: "faq",
            title: faqQuestion,
            content: faqAnswer,
            is_active: true,
          })
          .select()
          .single()
        if (error) throw error
        const newFaq: FAQItem = {
          id: data.id,
          question: faqQuestion,
          answer: faqAnswer,
        }
        setFaqs((prev) => [...prev, newFaq])
        toast.success("FAQ baru berhasil ditambahkan.")
      }
      setIsFaqModalOpen(false)
    } catch (err: any) {
      console.error("Gagal menyimpan FAQ:", err)
      toast.error("Gagal menyimpan FAQ.")
    }
  }

  function triggerDelete(type: "faq" | "file" | "url", id: string) {
    setDeleteConfirm({
      isOpen: true,
      type,
      id,
    })
  }

  async function handleConfirmDelete() {
    const { type, id } = deleteConfirm

    if (isMockAgent) {
      if (type === "faq") {
        setFaqs((prev) => prev.filter((f) => f.id !== id))
        toast.success("FAQ berhasil dihapus (Simulasi).")
      } else if (type === "file") {
        setFiles((prev) => prev.filter((f) => f.id !== id))
        toast.success("File latihan berhasil dihapus (Simulasi).")
      } else if (type === "url") {
        setScrapedUrls((prev) => prev.filter((u) => u.id !== id))
        toast.success("URL scrape berhasil dihapus (Simulasi).")
      }
      setDeleteConfirm({ isOpen: false, type: "faq", id: "" })
      return
    }

    try {
      const { error } = await supabase.from("knowledge_base").delete().eq("id", id)
      if (error) throw error
      if (type === "faq") {
        setFaqs((prev) => prev.filter((f) => f.id !== id))
        toast.success("FAQ berhasil dihapus.")
      } else if (type === "file") {
        setFiles((prev) => prev.filter((f) => f.id !== id))
        toast.success("File latihan berhasil dihapus.")
      } else if (type === "url") {
        setScrapedUrls((prev) => prev.filter((u) => u.id !== id))
        toast.success("URL scrape berhasil dihapus.")
      }
    } catch (err: any) {
      console.error("Gagal menghapus item:", err)
      toast.error("Gagal menghapus item dari database.")
    }
    setDeleteConfirm({ isOpen: false, type: "faq", id: "" })
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files
    if (!fileList || fileList.length === 0) return
    const file = fileList[0]
    setIsUploading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user && !isMockAgent) throw new Error("User session not found")
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/knowledge/process-file", {
        method: "POST",
        body: formData,
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData?.error || "Gagal memproses berkas.")
      }
      const data = await res.json()
      if (data.success && data.text) {
        if (!isMockAgent) {
          const { data: dbItem, error } = await supabase
            .from("knowledge_base")
            .insert({
              agent_id: selectedAgentId,
              user_id: user!.id,
              type: "file",
              title: file.name,
              content: data.text,
              is_active: true,
            })
            .select()
            .single()
          if (error) throw error
          setFiles((prev) => [...prev, { id: dbItem.id, name: file.name, size: `${(file.size / 1024).toFixed(0)} KB`, date: new Date().toLocaleDateString("id-ID"), status: "processed" }])
        } else {
          setFiles((prev) => [...prev, { id: Math.random().toString(), name: file.name, size: `${(file.size / 1024).toFixed(0)} KB`, date: "Hari ini", status: "processed" }])
        }
        toast.success("File berhasil diunggah dan dipelajari AI!")
      } else {
        throw new Error("Gagal mengekstrak teks.")
      }
    } catch (err: any) {
      console.error("Gagal memproses file:", err)
      toast.error(err?.message || "Gagal memproses file.")
    } finally {
      setIsUploading(false)
    }
  }

  async function handleScrapeUrl() {
    if (!urlInput.trim() || !urlInput.startsWith("http")) {
      toast.error("Format URL tidak valid. Harap mulai dengan http:// atau https://")
      return
    }
    setIsScraping(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user && !isMockAgent) throw new Error("User session not found")
      const res = await fetch("/api/knowledge/scrape-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData?.error || "Gagal scrape website.")
      }
      const data = await res.json()
      if (data.success) {
        if (!isMockAgent) {
          const { data: dbItem, error } = await supabase
            .from("knowledge_base")
            .insert({
              agent_id: selectedAgentId,
              user_id: user!.id,
              type: "url",
              title: data.title || urlInput,
              content: data.content,
              source_url: urlInput,
              is_active: true,
            })
            .select()
            .single()
          if (error) throw error
          setScrapedUrls((prev) => [...prev, { id: dbItem.id, url: urlInput, date: new Date().toLocaleDateString("id-ID"), status: "processed" }])
        } else {
          setScrapedUrls((prev) => [...prev, { id: Math.random().toString(), url: urlInput, date: "Hari ini", status: "processed" }])
        }
        setUrlInput("")
        toast.success("Halaman website berhasil di-scrape dan dipelajari AI!")
      } else {
        throw new Error("Gagal scrape website.")
      }
    } catch (err: any) {
      console.error("Gagal scrape URL:", err)
      toast.error(err?.message || "Gagal memproses website.")
    } finally {
      setIsScraping(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title="Knowledge Base"
          description="Latih asisten AI Anda dengan memberikan katalog produk, FAQ, berkas PDF, atau website resmi bisnis Anda."
        />
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-2xl shadow-sm shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Latih Agent:</span>
          {loadingAgents ? (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-550" />
          ) : (
            <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
              <SelectTrigger className="border-none bg-transparent font-bold text-xs h-7 focus:ring-0 p-0 text-slate-800 dark:text-slate-200 gap-1.5 min-w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-white text-xs">
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      <Tabs defaultValue="manual" className="space-y-6 max-w-4xl">
        <TabsList className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-2xl grid grid-cols-4 max-w-xl">
          <TabsTrigger value="manual" className="rounded-xl font-bold text-xs">
            <FileText className="mr-1.5 h-3.5 w-3.5" />
            Teks Manual
          </TabsTrigger>
          <TabsTrigger value="faq" className="rounded-xl font-bold text-xs">
            <HelpCircle className="mr-1.5 h-3.5 w-3.5" />
            FAQ Tanya Jawab
          </TabsTrigger>
          <TabsTrigger value="files" className="rounded-xl font-bold text-xs">
            <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
            File Upload
          </TabsTrigger>
          <TabsTrigger value="url" className="rounded-xl font-bold text-xs">
            <Globe className="mr-1.5 h-3.5 w-3.5" />
            Scraping URL
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Manual Text */}
        <TabsContent value="manual" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Informasi Umum Bisnis
            </h3>
            <textarea
              className="w-full min-h-[200px] p-4 bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 text-slate-100 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-550 leading-relaxed"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
            />
            <div className="pt-2">
              <Button onClick={handleSaveManual} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold">
                Simpan Informasi
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: FAQ */}
        <TabsContent value="faq" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450">
                Daftar Pertanyaan & Jawaban
              </h3>
              <Button size="sm" onClick={handleOpenAddFaq} className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
                <Plus className="mr-1.5 h-4 w-4" />
                Tambah FAQ
              </Button>
            </div>

            {faqs.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">Belum ada FAQ ditambahkan.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      <th className="pb-3">Pertanyaan</th>
                      <th className="pb-3">Jawaban</th>
                      <th className="pb-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs text-slate-650 dark:text-slate-350">
                    {faqs.map((faq) => (
                      <tr key={faq.id} className="border-b border-slate-50 dark:border-slate-900 last:border-none hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                        <td className="py-4 font-bold text-slate-900 dark:text-slate-200 max-w-xs truncate pr-4">{faq.question}</td>
                        <td className="py-4 max-w-sm truncate text-slate-450 pr-4">{faq.answer}</td>
                        <td className="py-4 text-right space-x-1 shrink-0">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenEditFaq(faq)} className="h-8 w-8 text-slate-400 hover:text-indigo-500">
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => triggerDelete("faq", faq.id)} className="h-8 w-8 text-slate-400 hover:text-rose-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Tab 3: File Upload */}
        <TabsContent value="files" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Unggah Berkas Katalog / FAQ
            </h3>

            {/* Hidden File Input */}
            <input
              type="file"
              id="file-upload-input"
              className="hidden"
              accept=".pdf,.docx,.txt,image/*"
              onChange={handleFileUpload}
              disabled={isUploading}
            />

            {/* Dropzone */}
            <div
              onClick={() => document.getElementById("file-upload-input")?.click()}
              className="border-2 border-dashed border-slate-205 dark:border-slate-800 hover:border-indigo-500/40 rounded-2xl p-10 text-center space-y-3 cursor-pointer bg-slate-50/30 dark:bg-slate-950/20 transition-all select-none"
            >
              <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full inline-block text-indigo-500">
                {isUploading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <UploadCloud className="h-8 w-8" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-200">
                  {isUploading ? "Mengunggah dan Menganalisis Berkas..." : "Klik untuk pilih file atau seret file ke sini"}
                </p>
                <p className="text-[10px] text-slate-500">PDF, DOCX, TXT, JPG, PNG (Maksimal 10MB)</p>
              </div>
            </div>

            {/* Uploaded Files List */}
            <div className="space-y-3 pt-2">
              <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">Berkas Terunggah ({files.length})</h4>
              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="p-3.5 border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-indigo-500/15 rounded-lg text-indigo-550 dark:text-indigo-400">
                        <File className="h-4.5 w-4.5" />
                      </div>
                      <div className="truncate">
                        <h5 className="font-bold text-slate-850 dark:text-slate-200 truncate">{file.name}</h5>
                        <span className="text-[10px] text-slate-450">{file.size} &bull; {file.date}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Processed
                      </span>
                      <Button variant="ghost" size="icon" onClick={() => triggerDelete("file", file.id)} className="h-8 w-8 text-slate-450 hover:text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tab 4: Scraping URL */}
        <TabsContent value="url" className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-202/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-slate-450 border-b border-slate-100 dark:border-slate-850 pb-2">
              Scraping Konten Website
            </h3>

            <div className="flex gap-2">
              <Input
                placeholder="https://toko-kopi.com/tentang-kami"
                className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-800 text-white text-xs h-10 placeholder-slate-500 focus-visible:ring-indigo-500"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={isScraping}
              />
              <Button
                onClick={handleScrapeUrl}
                disabled={isScraping || !urlInput}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shrink-0 px-5"
              >
                {isScraping ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Scraping...
                  </>
                ) : (
                  "Scrape & Pelajari"
                )}
              </Button>
            </div>

            {/* Scraped URLs List */}
            <div className="space-y-3 pt-2">
              <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">URL Website Terlatih ({scrapedUrls.length})</h4>
              <div className="space-y-2">
                {scrapedUrls.map((site) => (
                  <div
                    key={site.id}
                    className="p-3.5 border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-indigo-500/15 rounded-lg text-indigo-550 dark:text-indigo-400">
                        <Globe className="h-4.5 w-4.5" />
                      </div>
                      <span className="font-bold text-slate-850 dark:text-slate-200 truncate max-w-sm">{site.url}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Scraped
                      </span>
                      <Button variant="ghost" size="icon" onClick={() => triggerDelete("url", site.id)} className="h-8 w-8 text-slate-450 hover:text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* FAQ modal form */}
      <Dialog open={isFaqModalOpen} onOpenChange={setIsFaqModalOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-w-md rounded-2xl">
          <DialogHeader className="text-left space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-slate-900 dark:text-white font-bold text-lg">
              {editingFaq ? "Ubah FAQ" : "Tambah FAQ Baru"}
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs">
              Masukkan pertanyaan umum dan jawaban untuk dipelajari oleh asisten AI Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Pertanyaan (Q)</label>
              <Input
                placeholder="Apakah bisa bayar COD?"
                className="bg-slate-50 dark:bg-slate-950 border-slate-205 dark:border-slate-855 text-white h-10"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Jawaban (A)</label>
              <textarea
                placeholder="Ya Kak, kami melayani sistem pembayaran COD via..."
                className="w-full min-h-[100px] p-3 bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-855 text-slate-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => setIsFaqModalOpen(false)} className="text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850">
              Batal
            </Button>
            <Button
              onClick={handleSaveFaq}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
            >
              Simpan FAQ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Global Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, type: "faq", id: "" })}
        onConfirm={handleConfirmDelete}
        title="Hapus Sumber Pengetahuan?"
        description="Apakah Anda yakin ingin menghapus data pelatihan ini dari basis pengetahuan AI Anda? Tindakan ini tidak dapat dibatalkan."
        confirmText="Hapus Sekarang"
      />
    </div>
  )
}
