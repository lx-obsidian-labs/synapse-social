import { NextRequest, NextResponse } from "next/server"

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

function configError() {
  if (!supabaseUrl || !anonKey) return NextResponse.json({ error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY on the web server." }, { status: 503 })
  return null
}

export async function GET(request: NextRequest) {
  const missing = configError()
  if (missing) return missing
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "")
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey!, Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  if (!response.ok) return NextResponse.json({ error: "Session expired. Sign in again." }, { status: 401 })
  const user = await response.json()
  return NextResponse.json({ user: { id: user.id, email: user.email } })
}

export async function POST(request: NextRequest) {
  const missing = configError()
  if (missing) return missing
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const action = body?.action
  if (!email || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 256) {
    return NextResponse.json({ error: "Enter a valid email and a password of at least 8 characters." }, { status: 400 })
  }
  if (action !== "signin" && action !== "signup") return NextResponse.json({ error: "Unsupported authentication action." }, { status: 400 })
  const endpoint = action === "signup" ? "signup" : "token?grant_type=password"
  const response = await fetch(`${supabaseUrl}/auth/v1/${endpoint}`, {
    method: "POST",
    headers: { apikey: anonKey!, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = typeof data.msg === "string" ? data.msg : typeof data.message === "string" ? data.message : typeof data.error_description === "string" ? data.error_description : "Authentication failed."
    return NextResponse.json({ error: message }, { status: response.status })
  }
  if (action === "signup" && !data.access_token) {
    return NextResponse.json({ requiresEmailConfirmation: true, message: "Check your email to confirm your account, then sign in." })
  }
  return NextResponse.json({ accessToken: data.access_token, refreshToken: data.refresh_token, expiresIn: data.expires_in, user: { id: data.user?.id, email: data.user?.email } })
}
