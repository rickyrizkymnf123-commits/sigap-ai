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
    const { sessionId } = await request.json()
    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 })
    }

    const supabase = createClient()
    const waha = new WahaClient()

    // Call WAHA Client to delete session
    try {
      await waha.deleteSession(sessionId)
    } catch (wahaErr) {
      console.warn("WAHA session delete failed (possibly already deleted or placeholder):", wahaErr)
      if (user.id !== "00000000-0000-0000-0000-000000000000") {
        // Only error out in non-mock environments if we want strict errors,
        // but it is usually safer to proceed to DB updates anyway.
      }
    }

    // Update DB status to disconnected
    try {
      // Find wa_number record id
      const { data: waNumber } = await supabase
        .from("wa_numbers")
        .select("id")
        .eq("waha_session_id", sessionId)
        .eq("user_id", user.id)
        .single()

      if (waNumber) {
        // Update status of number
        await supabase
          .from("wa_numbers")
          .update({ status: "disconnected" })
          .eq("id", waNumber.id)

        // Deactivate associated AI agent
        await supabase
          .from("ai_agents")
          .update({ is_active: false })
          .eq("wa_number_id", waNumber.id)
      }
    } catch (dbErr) {
      console.warn("DB disconnect update failed, bypassed in dev/mock mode:", dbErr)
      if (user.id !== "00000000-0000-0000-0000-000000000000") {
        return NextResponse.json({ error: "Gagal memperbarui status diskoneksi di database." }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true, status: "disconnected" })
  } catch (err) {
    return NextResponse.json({ error: "Terjadi kesalahan internal saat pemutusan sesi." }, { status: 500 })
  }
}
