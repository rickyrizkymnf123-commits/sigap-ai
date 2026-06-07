import { createClient } from "../supabase/server"

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

export async function compileChatHistory(
  conversationId: string,
  limit = 10
): Promise<ChatMessage[]> {
  const supabase = createClient()

  // Retrieve last N messages in descending order (newest first)
  const { data: dbMessages, error } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching message history:", error)
    return []
  }

  if (!dbMessages || dbMessages.length === 0) {
    return []
  }

  // Reverse to get chronological order (oldest first)
  const messages: ChatMessage[] = dbMessages
    .reverse()
    .map((m: any) => ({
      role: m.role as "user" | "assistant",
      content: m.content || "",
    }))

  // Ensure total length under 2000 characters. If it exceeds, we remove oldest messages.
  let totalLength = messages.reduce((acc, m) => acc + m.content.length, 0)
  while (totalLength > 2000 && messages.length > 1) {
    const removed = messages.shift()
    if (removed) {
      totalLength -= removed.content.length
    }
  }

  return messages;
}
