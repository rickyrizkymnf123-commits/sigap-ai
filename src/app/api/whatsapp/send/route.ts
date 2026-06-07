import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"
import { WahaClient } from "@/lib/waha/client"

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { conversationId, to, text } = await request.json()
    if (!conversationId || !to || !text) {
      return NextResponse.json({ error: "conversationId, to, and text are required" }, { status: 400 })
    }

    const supabase = createClient()

    // 1. Get associated wa_number_id and waha_session_id
    let sessionId = ""
    let waNumberId = ""
    try {
      const { data: conv } = await supabase
        .from("conversations")
        .select("wa_number_id")
        .eq("id", conversationId)
        .eq("user_id", user.id)
        .single()

      if (conv) {
        waNumberId = conv.wa_number_id
        const { data: waNumber } = await supabase
          .from("wa_numbers")
          .select("waha_session_id")
          .eq("id", conv.wa_number_id)
          .single()
        
        if (waNumber) {
          sessionId = waNumber.waha_session_id
        }
      }
    } catch (dbErr) {
      console.warn("DB session query failed, applying mock defaults if in local dev:", dbErr)
      if (user.id === "00000000-0000-0000-0000-000000000000") {
        sessionId = "mock_session_active"
      } else {
        return NextResponse.json({ error: "Gagal menemukan nomor WhatsApp terhubung." }, { status: 500 })
      }
    }

    // 2. Insert operator message into DB
    let messageId = `mock-msg-${Date.now()}`
    const nowISO = new Date().toISOString()
    try {
      const { data: newMsg, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          user_id: user.id,
          role: "assistant",
          content: text,
          type: "text",
          is_ai_reply: false,
        })
        .select()
        .single()

      if (error) throw error
      if (newMsg) {
        messageId = newMsg.id
      }

      // Update last message in conversation
      await supabase
        .from("conversations")
        .update({
          last_message: text,
          last_message_at: nowISO,
          unread_count: 0
        })
        .eq("id", conversationId)
    } catch (dbInsertErr) {
      console.warn("DB message insert failed, bypassed in mock mode:", dbInsertErr)
      if (user.id !== "00000000-0000-0000-0000-000000000000") {
        return NextResponse.json({ error: "Gagal menyimpan pesan ke database." }, { status: 500 })
      }
    }

    // 3. Send message via WAHA client
    try {
      const waha = new WahaClient()
      await waha.sendTextMessage(sessionId, to, text)
    } catch (wahaSendErr) {
      console.warn("WAHA message send failed:", wahaSendErr)
      if (user.id !== "00000000-0000-0000-0000-000000000000") {
        return NextResponse.json({ error: "Gagal mengirimkan pesan melalui WhatsApp." }, { status: 500 })
      }
    }

    // Dev mock simulation: trigger a mock customer reply after 2 seconds
    if (user.id === "00000000-0000-0000-0000-000000000000") {
      setTimeout(async () => {
        const mockReply = `Ini balasan otomatis dari customer simulasi untuk pesan Anda: "${text}".`
        try {
          // Insert mock customer message
          await supabase.from("messages").insert({
            conversation_id: conversationId,
            user_id: user.id,
            role: "user",
            content: mockReply,
            type: "text",
          })
          
          await supabase
            .from("conversations")
            .update({
              last_message: mockReply,
              last_message_at: new Date().toISOString(),
              unread_count: 1
            })
            .eq("id", conversationId)
        } catch (simErr) {
          // Bypassed
        }
      }, 2000)
    }

    return NextResponse.json({
      success: true,
      messageId,
      timestamp: nowISO,
    })
  } catch (err) {
    return NextResponse.json({ error: "Terjadi kesalahan internal saat mengirim pesan." }, { status: 500 })
  }
}
