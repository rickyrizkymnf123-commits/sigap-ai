import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"
import { createSnapTransaction } from "@/lib/midtrans/client"
import { SUBSCRIPTION_PLANS } from "@/lib/constants"

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createClient()

    const { planId } = await request.json()
    if (!planId) {
      return NextResponse.json({ error: "Plan ID is required" }, { status: 400 })
    }

    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId)
    if (!plan) {
      return NextResponse.json({ error: "Plan tidak ditemukan" }, { status: 404 })
    }

    // Get user details
    const { data: profile } = await supabase
      .from("profiles")
      .select("email, full_name")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: "Profil user tidak ditemukan" }, { status: 404 })
    }

    // Generate unique order ID (under 50 chars: sub_[planId]_[cleanUserId]_[rand])
    const cleanUserId = user.id.replace(/-/g, "")
    const rand = Math.random().toString(36).substring(2, 6)
    const orderId = `sub_${plan.id}_${cleanUserId}_${rand}`

    const snapData = await createSnapTransaction({
      orderId,
      grossAmount: plan.price,
      itemDetails: [
        {
          id: plan.id,
          price: plan.price,
          quantity: 1,
          name: `Langganan Paket ${plan.name} Sigap.ai`,
        },
      ],
      customerDetails: {
        firstName: profile.full_name || user.email?.split("@")[0],
        email: profile.email || user.email || "",
      },
    })

    return NextResponse.json({
      success: true,
      token: snapData.token,
      redirectUrl: snapData.redirect_url,
      orderId,
    })
  } catch (err: any) {
    console.error("Create subscription error:", err)
    return NextResponse.json({ error: "Gagal memproses pembayaran langganan" }, { status: 500 })
  }
}
