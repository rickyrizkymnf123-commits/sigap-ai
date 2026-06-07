import { cookies } from "next/headers"
import { createClient } from "./server"

export interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
  };
}

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const supabase = createClient()
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      return {
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata,
      }
    }
  } catch (e) {
    // Supabase auth failed or not configured, fall through to mock check
  }

  // Check for mock session in development mode
  const cookieStore = cookies()
  const mockSession = cookieStore.get("sb-mock-session")
  const isPlaceholder = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("xxxx.supabase.co")
  
  if (isPlaceholder && process.env.NODE_ENV === "development" && mockSession) {
    return {
      id: "00000000-0000-0000-0000-000000000000",
      email: "toko@kopi.com",
      user_metadata: {
        full_name: "Pemilik Toko",
      }
    };
  }

  return null;
}
