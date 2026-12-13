import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedSession, hasTrustedRequestOrigin, consumeAiQuota } from "@/lib/server-session"

export const runtime = "nodejs"

export async function POST(req: NextRequest) {
  const session = await getAuthenticatedSession(req)
  if ("error" in session) return NextResponse.json({ error: session.error }, { status: session.status })
  if (!hasTrustedRequestOrigin(req)) return NextResponse.json({ error: "Untrusted request origin." }, { status: 403 })

  try {
    const contentLength = Number(req.headers.get("content-length") || 0)
    if (contentLength > 24 * 1024) return NextResponse.json({ error: "Request exceeds the 24 KB limit." }, { status: 413 })
    const body = await req.json().catch(() => null)
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : ""
    if (!prompt) return NextResponse.json({ error: "Prompt is required." }, { status: 400 })
    if (prompt.length > 12_000) return NextResponse.json({ error: "Prompt exceeds the 12,000 character limit." }, { status: 413 })
    const quota = await consumeAiQuota(session.userId, session.token)
    if (quota === "unavailable") return NextResponse.json({ error: "AI quota service is unavailable. Please retry later." }, { status: 503 })
    if (quota === "limited") return NextResponse.json({ error: "You have reached the AI request limit. Please try again later." }, { status: 429 })

    const apiKey = process.env.NVIDIA_API_KEY
    if (!apiKey) return NextResponse.json({ error: "NVIDIA API key is not configured on the server." }, { status: 503 })

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 45_000)
    let res: Response
    try {
      res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
        body: JSON.stringify({
          model: process.env.NVIDIA_MODEL || "meta/llama-3.1-8b-instruct",
          messages: [
            { role: "system", content: "You are Synapse, a professional social media content specialist. Generate engaging content based on the user's brief. Respect supplied brand facts and platform requirements. Do not invent product claims. Use emojis sparingly and include relevant hashtags only when appropriate. Return content without prefatory explanations." },
            { role: "user", content: prompt },
          ],
          max_tokens: 512, temperature: 0.7,
        }),
        signal: controller.signal,
      })
    } finally { clearTimeout(timeout) }
    if (!res.ok) {
      console.error("NVIDIA generation error:", res.status)
      return NextResponse.json({ error: "AI generation failed." }, { status: 502 })
    }
    const data = await res.json()
    const content = data.choices?.[0]?.message?.content?.trim() || ""
    if (!content) return NextResponse.json({ error: "The AI provider returned an empty response." }, { status: 502 })
    return NextResponse.json({ content })
  } catch (error) {
    if (error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")) return NextResponse.json({ error: "AI generation timed out. Please retry." }, { status: 504 })
    console.error("Generate API error:", error instanceof Error ? error.name : "unknown")
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
