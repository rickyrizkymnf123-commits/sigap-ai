import { createClient } from "./supabase/server"
import { PLAN_LIMITS } from "./constants"

/**
 * Deduct AI agent credits from user profile and log transaction.
 */
export async function deductCredit(
  userId: string,
  amount = 1,
  description = "Penggunaan balasan AI WhatsApp"
): Promise<boolean> {
  const supabase = createClient()

  try {
    // 1. Fetch current credits
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("credits_balance")
      .eq("id", userId)
      .single()

    if (profileErr || !profile) {
      throw new Error(`Failed to fetch profile: ${profileErr?.message}`)
    }

    if (profile.credits_balance < amount) {
      return false // Insufficient balance
    }

    const newBalance = profile.credits_balance - amount

    // 2. Update profiles table
    const { error: updateErr } = await supabase
      .from("profiles")
      .update({ credits_balance: newBalance })
      .eq("id", userId)

    if (updateErr) throw updateErr

    // 3. Log credit transaction
    await supabase.from("credit_transactions").insert({
      user_id: userId,
      amount: -amount,
      type: "usage",
      description,
    })

    return true
  } catch (err) {
    console.error("Credit deduction failed:", err)
    return false
  }
}

/**
 * Add credits to user profile (e.g., top-up, bonus, or rollover reset) and log transaction.
 */
export async function addCredits(
  userId: string,
  amount: number,
  type: "topup" | "bonus" | "rollover",
  description: string,
  orderId?: string
): Promise<boolean> {
  const supabase = createClient()

  try {
    // 1. Fetch current balance
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("credits_balance")
      .eq("id", userId)
      .single()

    if (profileErr || !profile) {
      throw new Error(`Failed to fetch profile: ${profileErr?.message}`)
    }

    const newBalance = profile.credits_balance + amount

    // 2. Update profiles balance
    const { error: updateErr } = await supabase
      .from("profiles")
      .update({ credits_balance: newBalance })
      .eq("id", userId)

    if (updateErr) throw updateErr

    // 3. Log transaction
    await supabase.from("credit_transactions").insert({
      user_id: userId,
      amount,
      type,
      description,
      midtrans_order_id: orderId,
    })

    return true
  } catch (err) {
    console.error("Failed to add credits:", err)
    return false
  }
}

/**
 * Reset and rollover credit balance for a user's billing cycle.
 */
export async function rolloverCredits(userId: string): Promise<boolean> {
  const supabase = createClient()

  try {
    // Fetch profile plan details
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("plan, credits_balance")
      .eq("id", userId)
      .single()

    if (profileErr || !profile) {
      throw new Error("Profile not found")
    }

    const plan = profile.plan as "free" | "starter" | "pro" | "business"
    const monthlyQuota = PLAN_LIMITS[plan]?.messages ?? 30

    // For paid plans, we reset to the monthly quota.
    // If they have unused credits from before, we log it as a rollover event.
    const difference = monthlyQuota - profile.credits_balance

    if (difference === 0) return true

    // Update profile
    const { error: updateErr } = await supabase
      .from("profiles")
      .update({ credits_balance: monthlyQuota })
      .eq("id", userId)

    if (updateErr) throw updateErr

    // Log the adjustment transaction
    await supabase.from("credit_transactions").insert({
      user_id: userId,
      amount: difference,
      type: "rollover",
      description: `Rollover kuota bulanan untuk paket ${plan}. Kuota disesuaikan ke ${monthlyQuota} kredit.`,
    })

    return true
  } catch (err) {
    console.error(`Rollover failed for user ${userId}:`, err)
    return false
  }
}
