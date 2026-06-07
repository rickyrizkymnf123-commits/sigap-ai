import { createClient } from "../supabase/server"

interface KnowledgeBaseItem {
  type: "text" | "faq" | "file" | "url"
  title: string | null
  content: string | null
  source_url: string | null
}

export async function compileKnowledgeContext(agentId: string): Promise<string> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from("knowledge_base")
    .select("type, title, content, source_url")
    .eq("agent_id", agentId)
    .eq("is_active", true)

  if (error) {
    console.error("Error fetching knowledge base:", error)
    return ""
  }

  if (!data || data.length === 0) {
    return ""
  }

  // Priority order: faq -> text -> file -> url
  const priority = { faq: 1, text: 2, file: 3, url: 4 }
  
  const sortedItems = [...data].sort((a, b) => {
    return (priority[a.type as keyof typeof priority] || 99) - (priority[b.type as keyof typeof priority] || 99)
  })

  const contextParts: string[] = []
  let currentLength = 0
  const MAX_CONTEXT_LENGTH = 4000

  for (const item of sortedItems) {
    let formattedItem = ""

    if (item.type === "faq") {
      formattedItem = `Pertanyaan: ${item.title || ""}\nJawaban: ${item.content || ""}`
    } else if (item.type === "text") {
      formattedItem = `Dokumen [${item.title || "Teks"}]:\n${item.content || ""}`
    } else if (item.type === "file") {
      formattedItem = `Konten File [${item.title || "File"}]:\n${item.content || ""}`
    } else if (item.type === "url") {
      formattedItem = `Website [${item.title || "Link"}] (Sumber: ${item.source_url || ""}):\n${item.content || ""}`
    }

    if (!formattedItem.trim()) continue

    // If adding this exceeds the limit, check if we can add a truncated version or skip
    const itemString = formattedItem + "\n---\n"
    if (currentLength + itemString.length > MAX_CONTEXT_LENGTH) {
      const remainingSpace = MAX_CONTEXT_LENGTH - currentLength
      if (remainingSpace > 100) {
        // Truncate this item
        contextParts.push(formattedItem.substring(0, remainingSpace - 10) + "... (konten terpotong)")
        break
      }
      break
    }

    contextParts.push(formattedItem)
    currentLength += itemString.length
  }

  return contextParts.join("\n---\n")
}
