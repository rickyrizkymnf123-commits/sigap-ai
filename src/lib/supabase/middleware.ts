import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session and retrieve authenticated user details
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()

  // Check for mock login session in development mode with placeholder credentials
  const mockSession = request.cookies.get("sb-mock-session")
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
  const isDevBypass = isPlaceholder && process.env.NODE_ENV === "development" && !!mockSession

  // 1. Dashboard protection
  if (url.pathname.startsWith("/dashboard")) {
    if (!user && !isDevBypass) {
      url.pathname = "/login"
      return NextResponse.redirect(url)
    }
  }

  // 2. Auth page redirection
  const authRoutes = ["/login", "/register", "/verify-email", "/forgot-password"]
  if (authRoutes.includes(url.pathname)) {
    if (user || isDevBypass) {
      url.pathname = "/dashboard"
      return NextResponse.redirect(url)
    }
  }

  // 3. Admin protection
  if (url.pathname.startsWith("/admin")) {
    if (!user && !isDevBypass) {
      url.pathname = "/login"
      return NextResponse.redirect(url)
    }

    if (isDevBypass) {
      return supabaseResponse
    }

    if (!user) {
      url.pathname = "/login"
      return NextResponse.redirect(url)
    }

    // Fetch profile role from database
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (!profile || profile.role !== "super_admin") {
      url.pathname = "/dashboard"
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
