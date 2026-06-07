import { createBrowserClient } from "@supabase/ssr"
import { MockSupabaseClient } from "./mock-client"

export function createClient() {
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
  if (isPlaceholder && process.env.NODE_ENV === "development") {
    return new MockSupabaseClient() as any
  }
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
