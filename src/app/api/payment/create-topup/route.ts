import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"
import { createSnapTransaction } from "@/lib/midtrans/client"
import { CREDIT_PACKAGES } from "@/lib/constants"

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createClient()

    const { packageId } = await request.json()
    if (!packageId) {
      return NextResponse.json({ error: "Package ID is required" }, { status: 400 })
    }

    const pkg = CREDIT_PACKAGES.find((p) => p.id === packageId)
    if (!pkg) {
      return NextResponse.json({ error: "Paket kredit tidak ditemukan" }, { status: 404 })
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

    // Generate unique order ID (under 50 chars: top_[packageId]_[cleanUserId]_[rand])
    const cleanUserId = user.id.replace(/-/g, "")
    const rand = Math.random().toString(36).substring(2, 6)
    const orderId = `top_${pkg.id}_${cleanUserId}_${rand}`

    const snapData = await createSnapTransaction({
      orderId,
      grossAmount: pkg.price,
      itemDetails: [
        {
          id: pkg.id,
          price: pkg.price,
          quantity: 1,
          name: `Topup ${pkg.messages + pkg.bonus} Kredit AI Sigap.ai`,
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
    console.error("Create topup error:", err)
    return NextResponse.json({ error: "Gagal memproses pembayaran topup" }, { status: 500 })
  }
}
