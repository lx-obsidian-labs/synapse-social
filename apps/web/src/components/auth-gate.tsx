"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { useAppStore, type AgentProfile, type WorkflowDefinition, type WorkflowExecution } from "@/store"

const TOKEN_KEY = "synapse-auth-access-token"

function WorkspaceSync({ token, children }: { token: string; children: ReactNode }) {
  const agents = useAppStore((s) => s.agents)
  const workflows = useAppStore((s) => s.workflows)
  const executions = useAppStore((s) => s.executions)
  const setAgents = useAppStore((s) => s.setAgents)
  const setWorkflows = useAppStore((s) => s.setWorkflows)
  const setExecutions = useAppStore((s) => s.setExecutions)
  const [loaded, setLoaded] = useState(false)
  const [syncError, setSyncError] = useState("")
  const skipSave = useRef(true)

  useEffect(() => {
    let active = true
    fetch("/api/workspace", { headers: { Authorization: "Bearer " + token }, cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || "Could not load cloud workspace.")
        if (!active) return
        if (data.agents?.length) setAgents(data.agents as AgentProfile[])
        if (data.workflows?.length) setWorkflows(data.workflows as WorkflowDefinition[])
        if (data.executions?.length) setExecutions(data.executions as WorkflowExecution[])
        setLoaded(true)
      })
      .catch((error) => { if (active) { setSyncError(error instanceof Error ? error.message : "Workspace sync failed."); setLoaded(true) } })
    return () => { active = false }
  }, [token, setAgents, setWorkflows, setExecutions])

  useEffect(() => {
    if (!loaded) return
    if (skipSave.current) { skipSave.current = false; return }
    const timer = window.setTimeout(() => {
      fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ agents, workflows, executions }),
      }).then(async (response) => {
        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          throw new Error(data.error || "Cloud workspace save failed.")
        }
        setSyncError("")
      }).catch((error) => setSyncError(error instanceof Error ? error.message : "Cloud workspace save failed."))
    }, 900)
    return () => window.clearTimeout(timer)
  }, [agents, workflows, executions, loaded, token])

  return <>{syncError && <div role="status" className="fixed bottom-4 right-4 z-[200] max-w-sm rounded-xl border border-amber-400/20 bg-[#101827] px-4 py-3 text-xs text-amber-200 shadow-xl">Workspace sync: {syncError}</div>}{children}</>
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const saved = window.localStorage.getItem(TOKEN_KEY) || ""
    if (!saved) { setChecking(false); return }
    fetch("/api/auth", { headers: { Authorization: "Bearer " + saved }, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Session expired")
        setToken(saved)
      })
      .catch(() => window.localStorage.removeItem(TOKEN_KEY))
      .finally(() => setChecking(false))
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setMessage("")
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, email, password }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || "Authentication failed.")
      if (data.requiresEmailConfirmation) { setMessage(data.message); setMode("signin"); return }
      if (!data.accessToken) throw new Error("No access token returned. Confirm your email address and sign in.")
      window.localStorage.setItem(TOKEN_KEY, data.accessToken)
      if (data.refreshToken) window.localStorage.setItem("synapse-auth-refresh-token", data.refreshToken)
      setToken(data.accessToken)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.")
    } finally {
      setBusy(false)
    }
  }

  function signOut() {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem("synapse-auth-refresh-token")
    setToken("")
  }

  if (checking) return <div className="flex min-h-screen items-center justify-center bg-[#080E1A] text-sm text-slate-400">Checking secure workspace…</div>
  if (!token) return (
    <main className="flex min-h-screen items-center justify-center bg-[#080E1A] px-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0D1728] p-7 shadow-2xl">
        <div className="mb-6 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-lg font-bold">S</div><div><div className="text-lg font-semibold">Synapse AI</div><div className="text-xs text-slate-500">LX Obsidian Labs · Secure workspace</div></div></div>
        <h1 className="text-xl font-semibold">{mode === "signin" ? "Sign in to your workspace" : "Create your workspace account"}</h1>
        <p className="mt-2 text-xs leading-5 text-slate-400">Your agents, workflows and execution history are isolated to your authenticated account.</p>
        <label className="mt-5 block space-y-2"><span className="text-xs text-slate-400">Email address</span><input type="email" required autoComplete="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#091222] px-3 py-3 text-sm outline-none focus:border-blue-400/50"/></label>
        <label className="mt-3 block space-y-2"><span className="text-xs text-slate-400">Password</span><input type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#091222] px-3 py-3 text-sm outline-none focus:border-blue-400/50"/></label>
        {message&&<p role="alert" className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[.06] p-3 text-xs text-amber-200">{message}</p>}
        <button disabled={busy} className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?"Please wait…":mode==="signin"?"Sign in":"Create account"}</button>
        <button type="button" onClick={()=>{setMode(mode==="signin"?"signup":"signin");setMessage("")}} className="mt-4 w-full text-xs text-slate-400 hover:text-white">{mode==="signin"?"New to Synapse? Create an account":"Already registered? Sign in"}</button>
      </form>
    </main>
  )
  return <WorkspaceSync token={token}><div className="relative"><div className="fixed right-4 top-3 z-[150] flex items-center gap-3 rounded-full border border-white/10 bg-[#0D1728]/95 px-3 py-2 text-[10px] text-slate-400 shadow-lg"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> Cloud workspace connected <button onClick={signOut} className="text-slate-300 hover:text-white">Sign out</button></div>{children}</div></WorkspaceSync>
}
