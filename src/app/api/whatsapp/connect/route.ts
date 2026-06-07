import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"
import { WahaClient } from "@/lib/waha/client"
import { PLAN_LIMITS } from "@/lib/constants"

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { displayName, reconnectNumberId } = await request.json()
    if (!displayName) {
      return NextResponse.json({ error: "Display name is required" }, { status: 400 })
    }

    const supabase = createClient()
    let plan: "free" | "starter" | "pro" | "business" = "free"
    let currentWaCount = 0

    // Fetch user profile plan & active WA numbers count
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("plan")
        .eq("id", user.id)
        .single()
      
      if (profile) {
        plan = profile.plan as any
      }

      const { count } = await supabase
        .from("wa_numbers")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .neq("status", "disconnected")

      currentWaCount = count || 0
    } catch (dbErr) {
      console.warn("DB profiles/wa_numbers read failed, applying mock defaults:", dbErr)
      if (user.id === "00000000-0000-0000-0000-000000000000") {
        plan = "pro" // default for mock user
        currentWaCount = 0
      } else {
        return NextResponse.json({ error: "Gagal memuat limit kuota langganan." }, { status: 500 })
      }
    }

    // Check plan limits
    const limit = PLAN_LIMITS[plan]?.wa || 1
    if (!reconnectNumberId && currentWaCount >= limit) {
      return NextResponse.json(
        { error: `Kuota nomor WhatsApp penuh. Paket ${plan.toUpperCase()} Anda hanya membolehkan maksimal ${limit} nomor terhubung.` },
        { status: 403 }
      )
    }

    // Generate unique session ID
    const sessionId = `sigap_${user.id.substring(0, 8)}_${Date.now()}`

    // Call WAHA Client
    const waha = new WahaClient()
    const wahaBaseUrl = process.env.WAHA_BASE_URL || ""
    const isWahaMock = !wahaBaseUrl || wahaBaseUrl.includes("localhost")
    let sessionCreated = false

    if (isWahaMock) {
      sessionCreated = true
    } else {
      try {
        const requestUrl = new URL(request.url)
        const appUrl = `${requestUrl.protocol}//${requestUrl.host}`
        const webhookUrl = `${appUrl}/api/webhook/waha`

        await waha.createSession(sessionId, webhookUrl)
        sessionCreated = true
      } catch (wahaErr: any) {
        console.error("WAHA session creation failed:", wahaErr)
        return NextResponse.json({ error: `Gagal terhubung dengan server WAHA: ${wahaErr.message || wahaErr}` }, { status: 500 })
      }
    }

    // Save to DB
    let waNumberId = reconnectNumberId || `mock-wa-id-${Date.now()}`
    try {
      if (reconnectNumberId) {
        const { error } = await supabase
          .from("wa_numbers")
          .update({
            phone_number: `PENDING_${sessionId}`,
            display_name: displayName,
            waha_session_id: sessionId,
            status: "scanning",
            connected_at: null,
          })
          .eq("id", reconnectNumberId)

        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from("wa_numbers")
          .insert({
            user_id: user.id,
            phone_number: `PENDING_${sessionId}`,
            display_name: displayName,
            waha_session_id: sessionId,
            status: "scanning",
          })
          .select()
          .single()

        if (error) throw error
        if (data) {
          waNumberId = data.id
        }
      }
    } catch (dbSaveErr) {
      console.warn("DB wa_numbers save/update failed, applying mock fallback:", dbSaveErr)
      if (user.id !== "00000000-0000-0000-0000-000000000000") {
        return NextResponse.json({ error: "Gagal menyimpan data nomor ke database." }, { status: 500 })
      }
    }

    return NextResponse.json({
      sessionId,
      waNumberId,
      status: "scanning",
    })
  } catch (err) {
    return NextResponse.json({ error: "Terjadi kesalahan internal." }, { status: 500 })
  }
}
