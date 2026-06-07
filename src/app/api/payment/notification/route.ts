import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { PLAN_LIMITS, CREDIT_PACKAGES } from "@/lib/constants"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { order_id, transaction_status, fraud_status, transaction_id } = body

    if (!order_id || !transaction_status) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
    }

    console.log(
      `Received Midtrans Webhook: order_id=${order_id}, status=${transaction_status}`
    )

    // Check if transaction is successful
    const isSuccess =
      transaction_status === "settlement" ||
      transaction_status === "capture" ||
      // Also allow mock payments for sandbox/local testing
      transaction_status === "mock_approved"

    if (!isSuccess) {
      return NextResponse.json({ success: true, message: "Ignored non-success status" })
    }

    // Parse order_id: [type]_[id]_[hexUserId]_[rand]
    const parts = order_id.split("_")
    if (parts.length < 4) {
      return NextResponse.json({ error: "Invalid order_id format" }, { status: 400 })
    }

    const type = parts[0] // "sub" or "top"
    const itemId = parts[1] // planId or packageId
    const hexUserId = parts[2]

    // Reconstruct UUID dashes (8-4-4-4-12)
    const userId = [
      hexUserId.slice(0, 8),
      hexUserId.slice(8, 12),
      hexUserId.slice(12, 16),
      hexUserId.slice(16, 20),
      hexUserId.slice(20),
    ].join("-")

    const supabase = createClient()

    if (type === "sub") {
      // 1. Plan lookup
      const planLimits = PLAN_LIMITS[itemId as keyof typeof PLAN_LIMITS]
      if (!planLimits) {
        return NextResponse.json({ error: "Plan limits not found" }, { status: 400 })
      }

      // Calculate quota
      const messagesQuota = planLimits.messages

      // 2. Fetch user's current profile details
      const { data: profile } = await supabase
        .from("profiles")
        .select("credits_balance")
        .eq("id", userId)
        .single()

      const currentBalance = profile?.credits_balance || 0
      const newBalance = currentBalance + messagesQuota

      // 3. Update profiles table (set plan and add credits)
      await supabase
        .from("profiles")
        .update({
          plan: itemId,
          credits_balance: newBalance,
        })
        .eq("id", userId)

      // 4. Record subscription active record (valid for 30 days)
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + planLimits.expireDays)

      await supabase.from("subscriptions").insert({
        user_id: userId,
        plan: itemId,
        status: "active",
        messages_quota: messagesQuota,
        expires_at: expiresAt.toISOString(),
        midtrans_order_id: order_id,
        midtrans_transaction_id: transaction_id || `tx_${Date.now()}`,
      })

      // 5. Record credit transaction history
      await supabase.from("credit_transactions").insert({
        user_id: userId,
        amount: messagesQuota,
        type: "bonus",
        description: `Aktivasi Paket Langganan: ${itemId.toUpperCase()}`,
        midtrans_order_id: order_id,
      })

      // 6. Create success notification for user
      await supabase.from("notifications").insert({
        user_id: userId,
        type: "credit_low",
        title: "Paket Berhasil Diaktifkan!",
        message: `Selamat, pembayaran paket ${itemId.toUpperCase()} Anda telah berhasil dikonfirmasi. Kuota ${messagesQuota} pesan telah ditambahkan ke saldo Anda.`,
      })
    } else if (type === "top") {
      // 1. Package lookup
      const pkg = CREDIT_PACKAGES.find((p) => p.id === itemId)
      if (!pkg) {
        return NextResponse.json({ error: "Credit package not found" }, { status: 400 })
      }

      const totalCreditsAdded = pkg.messages + pkg.bonus

      // 2. Fetch current balance
      const { data: profile } = await supabase
        .from("profiles")
        .select("credits_balance")
        .eq("id", userId)
        .single()

      const currentBalance = profile?.credits_balance || 0
      const newBalance = currentBalance + totalCreditsAdded

      // 3. Update profile balance
      await supabase
        .from("profiles")
        .update({ credits_balance: newBalance })
        .eq("id", userId)

      // 4. Record transaction log
      await supabase.from("credit_transactions").insert({
        user_id: userId,
        amount: totalCreditsAdded,
        type: "topup",
        description: `Topup Saldo Kredit AI (Paket ${pkg.name})`,
        midtrans_order_id: order_id,
      })

      // 5. Create notification
      await supabase.from("notifications").insert({
        user_id: userId,
        type: "credit_low",
        title: "Top-up Kredit Berhasil!",
        message: `Pembayaran top-up Anda berhasil. Saldo kredit Anda telah ditambahkan sebesar ${totalCreditsAdded} pesan. Terima kasih!`,
      })
    }

    return NextResponse.json({ success: true, message: "Webhook processed successfully" })
  } catch (err: any) {
    console.error("Webhook processing error:", err)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
