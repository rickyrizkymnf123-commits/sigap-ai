import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { WahaClient } from "@/lib/waha/client"
import { PLAN_LIMITS } from "@/lib/constants"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { event, session, payload } = body

    if (!event || !session) {
      return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 })
    }

    console.log(`Received WAHA Webhook: event=${event}, session=${session}`)

    const supabase = createClient()
    const waha = new WahaClient()

    // 1. Handle session.authenticated event
    if (event === "session.authenticated" || event === "session.connected") {
      const rawPhone = payload?.me?.id || "628123456789"
      const phone = rawPhone.split("@")[0]

      try {
        await supabase
          .from("wa_numbers")
          .update({
            status: "connected",
            phone_number: phone,
            connected_at: new Date().toISOString()
          })
          .eq("waha_session_id", session)
      } catch (dbErr) {
        console.warn("DB update failed during session authentication:", dbErr)
      }
      return NextResponse.json({ success: true })
    }

    // 2. Handle session.stopped event
    if (event === "session.stopped") {
      try {
        // Find owner of the number to send notifications
        const { data: waNumber } = await supabase
          .from("wa_numbers")
          .select("id, user_id, display_name")
          .eq("waha_session_id", session)
          .single()

        if (waNumber) {
          // Mark as disconnected in DB
          await supabase
            .from("wa_numbers")
            .update({ status: "disconnected" })
            .eq("id", waNumber.id)

          // Deactivate agent
          await supabase
            .from("ai_agents")
            .update({ is_active: false })
            .eq("wa_number_id", waNumber.id)

          // Create notification for user
          await supabase.from("notifications").insert({
            user_id: waNumber.user_id,
            type: "wa_disconnected",
            title: `WhatsApp Terputus - ${waNumber.display_name}`,
            message: `Koneksi nomor WhatsApp Anda (${waNumber.display_name}) telah terputus. Harap hubungkan ulang dari dashboard Anda.`,
          })
        }
      } catch (dbErr) {
        console.warn("DB update/notification failed during session stopped:", dbErr)
      }
      return NextResponse.json({ success: true })
    }

    // 3. Handle message event
    if (event === "message") {
      // Ignore messages sent by ourselves
      if (payload.fromMe === true) {
        return NextResponse.json({ success: true, message: "Ignored self message" })
      }

      const from = payload.from // e.g. "628123456789@c.us"
      const messageBody = payload.body || ""
      const isMedia = payload.hasMedia || false

      // Find connection details
      const { data: waNumber } = await supabase
        .from("wa_numbers")
        .select("id, user_id, status")
        .eq("waha_session_id", session)
        .single()

      if (!waNumber) {
        return NextResponse.json({ error: "WhatsApp number not found" }, { status: 404 })
      }

      // Check if user is active (credits balance & subscription status)
      const { data: profile } = await supabase
        .from("profiles")
        .select("plan, credits_balance")
        .eq("id", waNumber.user_id)
        .single()

      if (!profile) {
        return NextResponse.json({ error: "Profile not found" }, { status: 404 })
      }

      // If user has no credits left
      if (profile.credits_balance <= 0) {
        // Send alert notification to user
        await supabase.from("notifications").insert({
          user_id: waNumber.user_id,
          type: "credit_empty",
          title: "Kredit AI Habis",
          message: `Ada pesan masuk dari ${from.split("@")[0]}, namun asisten AI Anda tidak membalas karena saldo kredit Anda telah habis.`,
        })
        return NextResponse.json({ success: true, message: "Bypassed due to empty credits" })
      }

      // Get or Create conversation record
      let conversationId = ""
      const { data: existingConv } = await supabase
        .from("conversations")
        .select("id")
        .eq("wa_number_id", waNumber.id)
        .eq("contact_phone", from)
        .maybeSingle()

      if (existingConv) {
        conversationId = existingConv.id
      } else {
        const contactName = payload.sender?.pushname || from.split("@")[0]
        const { data: newConv } = await supabase
          .from("conversations")
          .insert({
            wa_number_id: waNumber.id,
            user_id: waNumber.user_id,
            contact_phone: from,
            contact_name: contactName,
            unread_count: 1,
            last_message: messageBody,
          })
          .select()
          .single()
        
        if (newConv) {
          conversationId = newConv.id
        }
      }

      // Save incoming customer message
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        user_id: waNumber.user_id,
        role: "user",
        content: messageBody,
        type: isMedia ? "image" : "text",
        waha_message_id: payload.id,
      })

      // Fetch active AI Agent for this number
      let agent = null
      try {
        const { data } = await supabase
          .from("ai_agents")
          .select("id, name, is_active, max_tokens, ai_model")
          .eq("wa_number_id", waNumber.id)
          .maybeSingle()
        agent = data
      } catch (err) {
        console.warn("Could not find agent by wa_number_id:", err)
      }

      // FALLBACK: Use the first active agent if none specifically bound to this number
      if (!agent) {
        try {
          const { data } = await supabase
            .from("ai_agents")
            .select("id, name, is_active, max_tokens, ai_model")
            .eq("is_active", true)
            .limit(1)
            .maybeSingle()
          agent = data
        } catch (err) {
          console.error("Fallback agent query failed:", err)
        }
      }

      // Only reply if agent is active
      if (agent && agent.is_active) {
        // AI reply generation using AI Engine
        let aiReplyText = ""
        try {
          const { processMessage } = await import("@/lib/ai/handler")
          aiReplyText = await processMessage({
            conversationId,
            agentId: agent.id,
            messageBody,
            userId: waNumber.user_id,
          })
        } catch (aiErr) {
          console.error("AI engine processing failed:", aiErr)
          aiReplyText = `Halo! Terima kasih atas pesan Anda. Mohon maaf saat ini asisten kami sedang sibuk, admin manusia akan segera membalas.`
        }

        // Apply Free plan watermark
        const plan = profile.plan as "free" | "starter" | "pro" | "business"
        const watermark = PLAN_LIMITS[plan]?.watermark ?? true
        if (watermark) {
          aiReplyText += "\n\n_Powered by Sigap.ai_"
        }

        // Send reply via WAHA API
        try {
          await waha.sendTextMessage(session, from, aiReplyText)

          // Deduct user credits (-1 credit per response)
          const newCredits = Math.max(0, profile.credits_balance - 1)
          const { deductCredit } = await import("@/lib/credits")
          await deductCredit(waNumber.user_id, 1, `Balasan AI otomatis ke ${from.split("@")[0]}`)

          // Save AI reply message to DB
          await supabase.from("messages").insert({
            conversation_id: conversationId,
            user_id: waNumber.user_id,
            role: "assistant",
            content: aiReplyText,
            type: "text",
            is_ai_reply: true,
          })

          // Update conversation last message details
          await supabase
            .from("conversations")
            .update({
              last_message: aiReplyText,
              last_message_at: new Date().toISOString(),
              unread_count: 0
            })
            .eq("id", conversationId)

          // Notification warnings on low credits balance
          if (newCredits === 20) {
            await supabase.from("notifications").insert({
              user_id: waNumber.user_id,
              type: "credit_low",
              title: "Kredit Hampir Habis",
              message: "Sisa saldo kredit AI Anda tinggal 20 pesan lagi. Segera top-up agar balasan AI tidak terhenti.",
            })
          } else if (newCredits === 0) {
            await supabase.from("notifications").insert({
              user_id: waNumber.user_id,
              type: "credit_empty",
              title: "Kredit Saldo Habis",
              message: "Saldo kredit AI Anda telah habis. Pembalasan pesan otomatis AI dihentikan sementara sampai Anda melakukan top-up.",
            })
          }
        } catch (sendErr) {
          console.error("Failed to send WAHA reply or save in DB:", sendErr)
        }
      }
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: true, message: "Unhandled event" })
  } catch (err) {
    console.error("Webhook endpoint error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
