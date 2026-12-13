import { NextRequest } from "next/server"

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export type AuthenticatedSession =
  | { userId: string; token: string }
  | { error: string; status: 401 | 503 }

export async function getAuthenticatedSession(request: NextRequest): Promise<AuthenticatedSession> {
  if (!supabaseUrl || !anonKey) return { error: "Supabase is not configured on the web server.", status: 503 }
  const token = request.cookies.get("synapse-access-token")?.value
  if (!token) return { error: "Authentication required.", status: 401 }
  try {
    const response = await fetch(supabaseUrl + "/auth/v1/user", {
      headers: { apikey: anonKey, Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) return { error: "Session expired. Sign in again.", status: 401 }
    const user = await response.json()
    if (typeof user?.id !== "string" || !user.id) return { error: "Session could not be verified.", status: 401 }
    return { userId: user.id, token }
  } catch {
    return { error: "Authentication service is temporarily unavailable.", status: 503 }
  }
}

export function hasTrustedRequestOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try { return new URL(origin).origin === request.nextUrl.origin } catch { return false }
}

/** Consume the shared per-user NVIDIA quota. Fail closed if quota enforcement is unavailable. */
export async function consumeAiQuota(userId: string): Promise<"allowed" | "limited" | "unavailable"> {
  if (!supabaseUrl || !serviceRoleKey) return "unavailable"
  try {
    const response = await fetch(supabaseUrl + "/rest/v1/rpc/consume_nvidia_proxy_quota", {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: "Bearer " + serviceRoleKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_user_id: userId }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) return "unavailable"
    const allowed = await response.json()
    return allowed === true ? "allowed" : "limited"
  } catch {
    return "unavailable"
  }
}
