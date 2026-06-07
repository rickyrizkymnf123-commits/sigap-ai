import { NextResponse } from "next/server"
import { executeLocalQuery } from "@/lib/supabase/mock-db"

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const result = await executeLocalQuery(payload)
    return NextResponse.json(result)
  } catch (err: any) {
    console.error("API Mock DB error:", err)
    return NextResponse.json({ data: null, error: err.message || err }, { status: 500 })
  }
}
