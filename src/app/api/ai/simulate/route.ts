import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { callAI } from "@/lib/ai/router"
import { compileKnowledgeContext } from "@/lib/ai/context"

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { messages, systemPrompt, model, agentId } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages array is required." }, { status: 400 })
    }

    // Attempt to pull knowledge context if agentId is provided
    let context = ""
    if (agentId) {
      try {
        context = await compileKnowledgeContext(agentId)
      } catch (err) {
        console.warn("Could not compile knowledge context for simulation:", err)
      }
    }

    const finalSystemPrompt = `
Anda adalah asisten AI simulasi yang berjalan di Playground Dashboard.
Gunakan data knowledge base dan instruksi prompt di bawah untuk membalas pesan pengguna.

KNOWLEDGE BASE:
${context || "Tidak ada data knowledge base tambahan."}

System Prompt Kustom:
${systemPrompt || "Layanilah pelanggan dengan ramah."}
`.trim()

    const formattedMessages = messages.map(m => ({
      role: m.role === "assistant" ? "assistant" as const : "user" as const,
      content: m.content || ""
    }))

    const reply = await callAI({
      model: model || "gemini-1.5-flash",
      systemPrompt: finalSystemPrompt,
      messages: formattedMessages,
      userId: user.id
    })

    return NextResponse.json({
      success: true,
      reply
    })
  } catch (err: any) {
    console.error("Simulate route error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
