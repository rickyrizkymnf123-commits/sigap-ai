import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"
import { WahaClient } from "@/lib/waha/client"

export async function GET(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get("sessionId")

  if (!sessionId) {
    return NextResponse.json({ error: "Session ID is required" }, { status: 400 })
  }

  try {
    const supabase = createClient()

    const wahaBaseUrl = process.env.WAHA_BASE_URL || ""
    const isWahaMock = !wahaBaseUrl || wahaBaseUrl.includes("localhost")

    // Handle dev mock mode simulation
    if (isWahaMock) {
      const sessionParts = sessionId.split("_")
      const creationTime = parseInt(sessionParts[sessionParts.length - 1] || "0")
      const elapsed = Date.now() - creationTime

      if (elapsed > 10000) { // simulate successful scan after 10 seconds
        // Update mock status in database if possible
        try {
          await supabase
            .from("wa_numbers")
            .update({
              status: "connected",
              phone_number: "6281234567890",
              connected_at: new Date().toISOString()
            })
            .eq("waha_session_id", sessionId)
        } catch (dbErr) {
          console.warn("DB update bypassed/failed:", dbErr)
        }

        return NextResponse.json({
          qr: "",
          status: "connected"
        })
      } else {
        // Return dummy QR code image (1x1 transparent PNG base64)
        const dummyQr = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        return NextResponse.json({
          qr: dummyQr,
          status: "scanning",
          countdown: Math.max(0, Math.floor((10000 - elapsed) / 1000))
        })
      }
    }

    // Real WAHA flow
    const waha = new WahaClient()
    const sessionInfo = await waha.getSessionStatus(sessionId)

    if (sessionInfo.status === "CONNECTED" || sessionInfo.status === "WORKING") {
      // Extract phone number from session config info
      // In WAHA, me details are often stored under config or me block. Fallback if not found.
      const rawPhone = (sessionInfo as any).config?.me?.id || (sessionInfo as any).me?.id || "628123456789"
      const phone = rawPhone.split("@")[0]

      try {
        await supabase
          .from("wa_numbers")
          .update({
            status: "connected",
            phone_number: phone,
            connected_at: new Date().toISOString()
          })
          .eq("waha_session_id", sessionId)
      } catch (dbErr) {
        console.error("Failed to update WA status to connected in DB:", dbErr)
      }

      return NextResponse.json({
        qr: "",
        status: "connected"
      })
    }

    if (sessionInfo.status === "STOPPED" || sessionInfo.status === "FAILED") {
      return NextResponse.json({
        qr: "",
        status: "expired"
      })
    }

    // Session is STARTING or SCANNING, retrieve QR code
    let qr = ""
    try {
      qr = await waha.getQRCode(sessionId)
    } catch (qrErr) {
      console.warn("Could not retrieve QR code, WAHA server might still be initializing session:", qrErr)
    }

    return NextResponse.json({
      qr,
      status: "scanning"
    })
  } catch (err) {
    console.error("QR endpoint error:", err)
    return NextResponse.json({ error: "Terjadi kesalahan internal saat mengambil QR." }, { status: 500 })
  }
}
