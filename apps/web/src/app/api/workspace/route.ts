import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedSession, hasTrustedRequestOrigin, neonDataApiUrl } from "@/lib/server-session"

function apiHeaders(token: string, extra: Record<string, string> = {}) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...extra }
}

async function readTable(table: string, token: string, order: string) {
  const base = neonDataApiUrl()
  const response = await fetch(`${base}/${table}?select=*&order=${order}.desc`, {
    headers: apiHeaders(token), cache: "no-store",
  })
  if (!response.ok) throw new Error(`Could not load ${table} (${response.status}).`)
  return response.json()
}

async function upsert(table: string, rows: unknown[], token: string) {
  if (!rows.length) return
  const response = await fetch(`${neonDataApiUrl()}/${table}?on_conflict=id`, {
    method: "POST",
    headers: apiHeaders(token, { Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify(rows), cache: "no-store",
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`Could not save ${table} (${response.status}): ${detail.slice(0, 240)}`)
  }
}

async function deleteMissing(table: string, ids: string[], userId: string, token: string) {
  const safeIds = ids.map(String).filter((id) => /^[A-Za-z0-9_-]{1,100}$/.test(id))
  const query = new URLSearchParams()
  query.set("user_id", "eq." + userId)
  query.set("id", safeIds.length ? "not.in.(" + safeIds.map((id) => '"' + id + '"').join(",") + ")" : "not.is.null")
  const response = await fetch(`${neonDataApiUrl()}/${table}?${query}`, {
    method: "DELETE",
    headers: apiHeaders(token, { Prefer: "return=minimal" }), cache: "no-store",
  })
  if (!response.ok) throw new Error(`Could not reconcile deleted ${table} records (${response.status}).`)
}

export async function GET(request: NextRequest) {
  const session = await getAuthenticatedSession(request)
  if ("error" in session) return NextResponse.json({ error: session.error }, { status: session.status })
  try {
    const [agents, workflows, executions] = await Promise.all([
      readTable("agent_profiles", session.token, "updated_at"),
      readTable("workflow_definitions", session.token, "updated_at"),
      readTable("workflow_executions", session.token, "started_at"),
    ])
    return NextResponse.json({
      agents: agents.map((row: any) => ({ id: row.id, name: row.name, specialty: row.specialty, instructions: row.instructions, active: row.active, createdAt: row.created_at })),
      workflows: workflows.map((row: any) => ({ id: row.id, name: row.name, description: row.description, agent: row.agent_name, steps: row.steps, status: row.status, createdAt: row.created_at, updatedAt: row.updated_at })),
      executions: executions.map((row: any) => ({ id: row.id, workflowId: row.workflow_id || "", workflowName: row.workflow_name, status: row.status, startedAt: row.started_at, completedAt: row.completed_at || row.started_at, summary: row.summary })),
    })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Workspace load failed." }, { status: 502 })
  }
}

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession(request)
  if ("error" in session) return NextResponse.json({ error: session.error }, { status: session.status })
  if (!hasTrustedRequestOrigin(request)) return NextResponse.json({ error: "Untrusted request origin." }, { status: 403 })
  const body = await request.json().catch(() => null)
  if (!body || !Array.isArray(body.agents) || !Array.isArray(body.workflows) || !Array.isArray(body.executions)) {
    return NextResponse.json({ error: "Invalid workspace snapshot." }, { status: 400 })
  }
  if (body.agents.length > 100 || body.workflows.length > 100 || body.executions.length > 500) {
    return NextResponse.json({ error: "Workspace snapshot exceeds allowed limits." }, { status: 413 })
  }
  if (body.workflows.some((workflow: any) => !Array.isArray(workflow?.steps) || workflow.steps.length < 1)) {
    return NextResponse.json({ error: "Each workflow must contain at least one step." }, { status: 400 })
  }
  const user_id = session.userId
  const now = new Date().toISOString()
  const agents = body.agents.map((a: any) => ({ id: String(a.id), user_id, name: String(a.name).slice(0,100), specialty: String(a.specialty || "").slice(0,160), instructions: String(a.instructions || "").slice(0,12000), active: a.active !== false, created_at: a.createdAt || now, updated_at: now }))
  const workflows = body.workflows.map((w: any) => ({
    id: String(w.id), user_id, name: String(w.name).slice(0,160), description: String(w.description || "").slice(0,2000),
    agent_name: String(w.agent || "").slice(0,160),
    steps: Array.isArray(w.steps) ? w.steps.slice(0,50).map((s: any) => ({ id: String(s.id).slice(0,100), title: String(s.title).slice(0,160), instruction: String(s.instruction || "").slice(0,12000), status: ["queued","running","completed","failed"].includes(s.status) ? s.status : "queued", output: String(s.output || "").slice(0,30000) })) : [],
    status: ["ready","running","completed","failed"].includes(w.status) ? w.status : "ready",
    created_at: w.createdAt || now, updated_at: now,
  }))
  const executions = body.executions.map((e: any) => ({
    id: String(e.id), user_id, workflow_id: e.workflowId ? String(e.workflowId) : null,
    workflow_name: String(e.workflowName || "Workflow").slice(0,160),
    status: ["completed","failed","stopped"].includes(e.status) ? e.status : "failed",
    input_brief: "", summary: String(e.summary || "").slice(0,4000),
    started_at: e.startedAt || now, completed_at: e.completedAt || now,
  }))
  try {
    await upsert("agent_profiles", agents, session.token)
    await upsert("workflow_definitions", workflows, session.token)
    await upsert("workflow_executions", executions, session.token)
    await deleteMissing("workflow_executions", executions.map((row: any) => row.id), user_id, session.token)
    await deleteMissing("workflow_definitions", workflows.map((row: any) => row.id), user_id, session.token)
    await deleteMissing("agent_profiles", agents.map((row: any) => row.id), user_id, session.token)
    return NextResponse.json({ success: true, saved: { agents: agents.length, workflows: workflows.length, executions: executions.length } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Workspace save failed." }, { status: 502 })
  }
}
