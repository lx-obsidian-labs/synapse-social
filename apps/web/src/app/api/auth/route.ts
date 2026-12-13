import { NextRequest, NextResponse } from "next/server"

const authUrl = process.env.NEON_AUTH_BASE_URL
const SESSION_COOKIE = "__Secure-neon-auth.session_token"

function configError() {
  if (!authUrl) return NextResponse.json({ error: "Neon Auth is not configured. Set NEON_AUTH_BASE_URL on the web server." }, { status: 503 })
  return null
}

function sessionCookie(request: NextRequest) {
  const secure = request.cookies.get(SESSION_COOKIE)?.value
  if (secure) return { name: SESSION_COOKIE, value: secure }
  const legacy = request.cookies.get("neon-auth.session_token")?.value
  return legacy ? { name: "neon-auth.session_token", value: legacy } : null
}

function setSessionCookie(response: NextResponse, rawSetCookie: string | null) {
  if (!rawSetCookie) return
  const first = rawSetCookie.split(/,\s*(?=[^;,]+=)/, 1)[0]
  const pair = first.split(";")[0]
  const separator = pair.indexOf("=")
  if (separator < 1) return
  const name = pair.slice(0, separator).trim()
  const value = pair.slice(separator + 1).trim()
  if (!["__Secure-neon-auth.session_token", "neon-auth.session_token"].includes(name) || !value) return
  response.cookies.set(name, value, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })
}

function clearSessionCookies(response: NextResponse) {
  for (const name of [SESSION_COOKIE, "neon-auth.session_token"]) {
    response.cookies.set(name, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 })
  }
}

async function neonRequest(path: string, request: NextRequest, body?: unknown) {
  const cookie = sessionCookie(request)
  return fetch(`${authUrl}/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: request.nextUrl.origin,
      ...(cookie ? { Cookie: `${cookie.name}=${cookie.value}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  })
}

export async function GET(request: NextRequest) {
  const missing = configError()
  if (missing) return missing
  try {
    if (!sessionCookie(request)) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 })
    const upstream = await neonRequest("get-session", request)
    const data = await upstream.json().catch(() => ({}))
    const user = data?.user || data?.data?.user
    if (!upstream.ok || typeof user?.id !== "string") {
      const response = NextResponse.json({ error: "Session expired. Sign in again." }, { status: 401 })
      clearSessionCookies(response)
      return response
    }
    const response = NextResponse.json({ user: { id: user.id, email: user.email || "" } })
    setSessionCookie(response, upstream.headers.get("set-cookie"))
    return response
  } catch {
    return NextResponse.json({ error: "Neon Auth is temporarily unavailable." }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  const missing = configError()
  if (missing) return missing
  const body = await request.json().catch(() => ({}))
  if (body?.action === "signout") {
    try { await neonRequest("sign-out", request, {}) } catch { /* Local sign-out must still clear the session. */ }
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

  try {
    const endpoint = action === "signup" ? "sign-up/email" : "sign-in/email"
    const upstream = await neonRequest(endpoint, request, {
      email,
      password,
      ...(action === "signup" ? { name: email.split("@")[0] || "Synapse User" } : {}),
    })
    const data = await upstream.json().catch(() => ({}))
    if (!upstream.ok) {
      const message = data?.message || data?.error || "Authentication failed."
      return NextResponse.json({ error: String(message).slice(0, 240) }, { status: upstream.status })
    }
    const response = NextResponse.json({ success: true, user: { id: data?.user?.id || data?.data?.user?.id, email: data?.user?.email || data?.data?.user?.email || email } })
    setSessionCookie(response, upstream.headers.get("set-cookie"))
    if (action === "signup" && !upstream.headers.get("set-cookie")) {
      return NextResponse.json({ requiresEmailConfirmation: true, message: "Your account was created. Sign in after completing any email verification requested." })
    }
    return response
  } catch {
    return NextResponse.json({ error: "Neon Auth is temporarily unavailable. Please retry." }, { status: 503 })
  }
}
