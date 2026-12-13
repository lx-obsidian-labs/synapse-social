import { NextRequest, NextResponse } from "next/server"

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const ACCESS_COOKIE = "synapse-access-token"
const REFRESH_COOKIE = "synapse-refresh-token"

function configError() {
  if (!supabaseUrl || !anonKey) return NextResponse.json({ error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY on the web server." }, { status: 503 })
  return null
}

function setSessionCookies(response: NextResponse, data: any) {
  const secure = process.env.NODE_ENV === "production"
  response.cookies.set(ACCESS_COOKIE, data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Number(data.expires_in) || 3600 })
  if (data.refresh_token) response.cookies.set(REFRESH_COOKIE, data.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 })
}

function clearSessionCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 })
  response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 })
}

async function refreshSession(refreshToken: string) {
  return fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: anonKey!, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  })
}

export async function GET(request: NextRequest) {
  const missing = configError()
  if (missing) return missing
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
  if (accessToken) {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey!, Authorization: `Bearer ${accessToken}` }, cache: "no-store" })
    if (response.ok) {
      const user = await response.json()
      return NextResponse.json({ user: { id: user.id, email: user.email } })
    }
  }
  if (refreshToken) {
    const refreshed = await refreshSession(refreshToken)
    const data = await refreshed.json().catch(() => ({}))
    if (refreshed.ok && data.access_token) {
      const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey!, Authorization: `Bearer ${data.access_token}` }, cache: "no-store" })
      if (userResponse.ok) {
        const user = await userResponse.json()
        const response = NextResponse.json({ user: { id: user.id, email: user.email } })
        setSessionCookies(response, data)
        return response
      }
    }
  }
  const response = NextResponse.json({ error: "Sign in to continue." }, { status: 401 })
  clearSessionCookies(response)
  return response
}

export async function POST(request: NextRequest) {
  const missing = configError()
  if (missing) return missing
  const body = await request.json().catch(() => ({}))
  if (body?.action === "signout") {
    const response = NextResponse.json({ success: true })
    clearSessionCookies(response)
    return response
  }
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const action = body?.action
  if (!email || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 256) {
    return NextResponse.json({ error: "Enter a valid email and a password of at least 8 characters." }, { status: 400 })
  }
  if (action !== "signin" && action !== "signup") return NextResponse.json({ error: "Unsupported authentication action." }, { status: 400 })
  const endpoint = action === "signup" ? "signup" : "token?grant_type=password"
  const upstream = await fetch(`${supabaseUrl}/auth/v1/${endpoint}`, {
    method: "POST",
    headers: { apikey: anonKey!, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  })
  const data = await upstream.json().catch(() => ({}))
  if (!upstream.ok) {
    const message = typeof data.msg === "string" ? data.msg : typeof data.message === "string" ? data.message : typeof data.error_description === "string" ? data.error_description : "Authentication failed."
    return NextResponse.json({ error: message }, { status: upstream.status })
  }
  if (action === "signup" && !data.access_token) {
    return NextResponse.json({ requiresEmailConfirmation: true, message: "Check your email to confirm your account, then sign in." })
  }
  if (!data.access_token) return NextResponse.json({ error: "No session returned. Confirm your email address and sign in." }, { status: 401 })
  const response = NextResponse.json({ success: true, user: { id: data.user?.id, email: data.user?.email } })
  setSessionCookies(response, data)
  return response
}
