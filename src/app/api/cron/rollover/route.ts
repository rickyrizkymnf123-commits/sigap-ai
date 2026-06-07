import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { rolloverCredits } from "@/lib/credits"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    // Basic authorization header check to protect the cron endpoint (optional)
    const { searchParams } = new URL(request.url)
    const secret = searchParams.get("secret")
    const cronSecret = process.env.CRON_SECRET || "local-cron-bypass-key"

    const isLocal = process.env.NODE_ENV === "development"
    if (secret !== cronSecret && !isLocal) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[CRON] Initiating credit rollover job...")

    const supabase = createClient()
    
    // Fetch all profiles
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, email, plan")

    if (error) {
      throw new Error(`Failed to fetch profiles: ${error.message}`)
    }

    if (!profiles || profiles.length === 0) {
      return NextResponse.json({ success: true, message: "No profiles found to rollover" })
    }

    const results = []
    for (const profile of profiles) {
      const success = await rolloverCredits(profile.id)
      results.push({
        id: profile.id,
        email: profile.email,
        plan: profile.plan,
        success,
      })
    }

    console.log(`[CRON] Rollover job completed. Processed ${results.length} profiles.`)

    return NextResponse.json({
      success: true,
      processed: results.length,
      details: results,
    })
  } catch (err: any) {
    console.error("Cron rollover job failed:", err)
    return NextResponse.json({ error: err.message || err }, { status: 500 })
  }
}
