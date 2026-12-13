import { NextRequest } from "next/server"

const authUrl = process.env.NEON_AUTH_BASE_URL
const dataApiUrl = process.env.NEON_DATA_API_URL
const SESSION_COOKIE = "__Secure-neon-auth.session_token"

export type AuthenticatedSession =
  | { userId: string; token: string }
  | { error: string; status: 401 | 503 }

export async function getAuthenticatedSession(request: NextRequest): Promise<AuthenticatedSession> {
  if (!authUrl || !dataApiUrl) return { error: "Neon Auth or Data API is not configured on the web server.", status: 503 }
  const secureCookie = request.cookies.get(SESSION_COOKIE)?.value
  const legacyCookie = request.cookies.get("neon-auth.session_token")?.value
  const cookieName = secureCookie ? SESSION_COOKIE : "neon-auth.session_token"
  const cookieValue = secureCookie || legacyCookie
  if (!cookieValue) return { error: "Authentication required.", status: 401 }
  try {
    const response = await fetch(`${authUrl}/get-session`, {
      headers: { Cookie: `${cookieName}=${cookieValue}`, Origin: request.nextUrl.origin },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) return { error: "Session expired. Sign in again.", status: 401 }
    const data = await response.json()
    const user = data?.user || data?.data?.user
    const token = response.headers.get("set-auth-jwt")
    if (typeof user?.id !== "string" || !user.id || !token) {
      return { error: "Neon session could not be verified. Please sign in again.", status: 401 }
    }
    return { userId: user.id, token }
  } catch {
    return { error: "Neon authentication service is temporarily unavailable.", status: 503 }
  }
}

export function hasTrustedRequestOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try { return new URL(origin).origin === request.nextUrl.origin } catch { return false }
}

/** Consume the authenticated user's quota through Neon Data API and its RLS-aware function. */
export async function consumeAiQuota(userId: string, token: string): Promise<"allowed" | "limited" | "unavailable"> {
  if (!dataApiUrl) return "unavailable"
  try {
    const response = await fetch(`${dataApiUrl}/rpc/consume_ai_quota`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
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

export function neonDataApiUrl() {
  return dataApiUrl
}
